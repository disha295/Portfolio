import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Link } from "react-router-dom";
import { buildRoom } from "./buildRoom";
import { palettes } from "../data/palettes";
import { roomObjects, getRoom, kindColor } from "../data/room";

const vertexShader = /* glsl */ `
  attribute vec2 aTone;
  attribute float aId, aRand, aSize;
  uniform vec3 uColors[5], uNight;
  uniform float uScan, uTime, uFocus, uScale;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float passed = uScan - p.x;
    float settle = 1.0 - smoothstep(0.0, 1.3, passed);
    p.y += settle * (aRand - 0.4) * 1.1;
    p.x += settle * (fract(aRand * 7.0) - 0.5) * 0.5;
    float flash = step(0.0, passed) * exp(-passed * 2.2);
    float twinkle = 0.85 + 0.15 * sin(uTime * 1.6 + aRand * 40.0);
    float focus = uFocus < 0.0 ? 1.0 : (abs(aId - uFocus) < 0.5 ? 1.45 : 0.4);
    // Dim points fade toward the background, so this works on dark and light rooms
    float strength = clamp(aTone.y * focus * twinkle * 0.8, 0.0, 1.0);
    vColor = mix(mix(uNight, uColors[int(aTone.x + 0.5)], strength), uColors[0], flash * 0.75);
    vAlpha = smoothstep(0.0, 0.12, passed);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = max(1.3, aSize * uScale * (1.0 + flash * 0.9) / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vAlpha < 0.01) discard;
    gl_FragColor = vec4(vColor, vAlpha * smoothstep(0.5, 0.2, d));
  }
`;

const SCAN_START = 0.35;
const SCAN_TIME = 3.3;
const byOrder = [...roomObjects].sort((a, b) => a.order - b.order);
// Seconds at which each box locks on, once the line has gone past the object
const lockTime = Object.fromEntries(byOrder.map((o, i) => [o.id, 1.9 + i * 0.45 + (o.key === "dog" ? 0.7 : 0)]));
const FINISHED = Math.max(...Object.values(lockTime)) + 0.5;

const ScanRoom = ({ palette, still, portrait, paused, runId, skipIntro, onFail, onDone }) => {
  const host = useRef(null);
  const boxes = useRef({});
  const api = useRef(null);
  const live = useRef({ palette, paused, onDone, onFail });
  const [found, setFound] = useState(() => new Set());

  useEffect(() => {
    const repaint = live.current.palette !== palette;
    live.current = { palette, paused, onDone, onFail };
    if (repaint) api.current?.paint(palette);
    api.current?.wake();
  }, [palette, paused, onDone, onFail]);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" });
    } catch {
      live.current.onFail?.();
      return;
    }
    const small = el.clientWidth < 768;
    const room = getRoom(portrait);
    const ROOM = room.bounds;
    const SCAN_FROM = -ROOM.x - 0.6;
    const SCAN_TO = ROOM.x + 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.75));
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.className = "absolute inset-0 h-full w-full";
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    const { geometry, occluders } = buildRoom(small ? 55000 : 130000, room);
    const uniforms = {
      uColors: { value: Array.from({ length: 5 }, () => new THREE.Color()) },
      uNight: { value: new THREE.Color() },
      uScan: { value: SCAN_FROM },
      uTime: { value: 0 },
      uFocus: { value: -1 },
      uScale: { value: 1 },
    };
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader, fragmentShader,
      transparent: true, depthWrite: false,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    points.renderOrder = 1;
    scene.add(points);

    // Invisible solids hide the far side of each object, so shapes read as solid
    const hide = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 3 });
    occluders.forEach((g) => scene.add(new THREE.Mesh(g, hide)));

    // The scan line: a tall sheet of light crossing the room
    const sheetGeo = new THREE.PlaneGeometry(ROOM.front - ROOM.back, ROOM.y).rotateY(Math.PI / 2);
    const sheetMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
    const edgeGeo = new THREE.EdgesGeometry(sheetGeo);
    const edgeMat = new THREE.LineBasicMaterial();
    const sheet = new THREE.Group();
    sheet.add(new THREE.Mesh(sheetGeo, sheetMat), new THREE.LineSegments(edgeGeo, edgeMat));
    sheet.position.set(SCAN_FROM, ROOM.y / 2, (ROOM.front + ROOM.back) / 2);
    scene.add(sheet);

    let w = 1, h = 1, dist = 15;
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Fit the objects into the space the headline leaves free
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const share = portrait ? 1 : 0.62;
      dist = portrait
        ? Math.max(15, 3.9 / (half * camera.aspect) + 1)
        : Math.max(13.5, 5.6 / (half * camera.aspect * share));
      if (portrait) camera.setViewOffset(w, h, 0, h * 0.19, w, h);
      else camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
      camera.updateProjectionMatrix();
      uniforms.uScale.value = (h * renderer.getPixelRatio() * (portrait ? 0.045 : 0.038));
    };

    const v = new THREE.Vector3();
    const placeBoxes = () => {
      for (const o of room.objects) {
        const node = boxes.current[o.id];
        if (!node) continue;
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < 8; i++) {
          v.set(
            o.at[0] + (i & 1 ? 0.5 : -0.5) * o.size[0],
            o.at[1] + (i & 2 ? 0.5 : -0.5) * o.size[1],
            o.at[2] + (i & 4 ? 0.5 : -0.5) * o.size[2]
          ).project(camera);
          const px = (v.x * 0.5 + 0.5) * w;
          const py = (-v.y * 0.5 + 0.5) * h;
          x0 = Math.min(x0, px); x1 = Math.max(x1, px);
          y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        }
        node.style.transform = `translate(${x0}px, ${y0}px)`;
        node.style.width = `${x1 - x0}px`;
        node.style.height = `${y1 - y0}px`;
        node.dataset.flip = x0 + 140 > w;
      }
    };

    let clock = still || skipIntro ? FINISHED : 0;
    let done = false;
    let shown = 0;
    let frame = 0;
    let last = 0;
    let visible = true;

    const draw = () => {
      const t = THREE.MathUtils.clamp((clock - SCAN_START) / SCAN_TIME, 0, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const scan = THREE.MathUtils.lerp(SCAN_FROM, SCAN_TO, eased);
      uniforms.uScan.value = t === 1 ? 100 : scan;
      uniforms.uTime.value = clock;
      sheet.visible = t > 0 && t < 1 && scan < ROOM.x;
      sheet.position.x = scan;

      look.x += (look.tx - look.x) * 0.05;
      look.y += (look.ty - look.y) * 0.05;
      const drift = still ? 0 : Math.sin(clock * 0.22) * 0.07;
      const a = look.x * 0.24 + drift;
      camera.position.set(Math.sin(a) * dist, 3.5 + look.y * 1.1, Math.cos(a) * dist);
      camera.lookAt(0, portrait ? 3.7 : 2.9, 0);
      camera.updateMatrixWorld();
      placeBoxes();
      renderer.render(scene, camera);

      const n = byOrder.filter((o) => clock >= lockTime[o.id]).length;
      if (n !== shown) {
        shown = n;
        setFound(new Set(byOrder.slice(0, n).map((o) => o.id)));
      }
      if (!done && clock >= FINISHED) {
        done = true;
        live.current.onDone?.();
      }
    };

    const loop = (now) => {
      frame = 0;
      clock += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
      wake();
    };
    const wake = () => {
      if (frame || still || !visible || document.hidden || live.current.paused) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      look.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      look.ty = 1 - ((e.clientY - r.top) / r.height) * 2;
    };
    const onHidden = () => (document.hidden ? stop() : wake());
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else stop();
    });
    const sized = new ResizeObserver(() => {
      resize();
      draw();
    });
    seen.observe(el);
    sized.observe(el);
    if (!still) window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onHidden);

    // The shader writes screen colors directly, so undo the linear conversion
    const raw = (hex, target) => target.set(hex).convertLinearToSRGB();
    const paint = (key) => {
      const c = palettes[key];
      [c.accent, c.accent2, c.design, c.onNight, c.frame].forEach((hex, i) => raw(hex, uniforms.uColors.value[i]));
      raw(c.night, uniforms.uNight.value);
      renderer.setClearColor(c.night);
      sheetMat.color.set(c.accent);
      edgeMat.color.set(c.accent);
      if (!frame) draw();
    };

    api.current = {
      wake,
      paint,
      focus: (id) => {
        uniforms.uFocus.value = id;
        if (!frame) draw();
      },
    };
    resize();
    paint(live.current.palette);
    wake();

    return () => {
      stop();
      api.current = null;
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onHidden);
      [geometry, material, hide, sheetGeo, sheetMat, edgeGeo, edgeMat, ...occluders].forEach((x) => x.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [still, portrait, runId, skipIntro]);

  return (
    <div ref={host} className="absolute inset-0 overflow-hidden">
      <ul>
        {byOrder.map((o) => (
          <li key={o.id}>
            <Link
              to={o.to}
              ref={(n) => (boxes.current[o.id] = n)}
              className="det z-10"
              aria-label={o.name}
              data-on={found.has(o.id)}
              style={{ "--det": kindColor[o.kind] }}
              onPointerEnter={() => api.current?.focus(o.id)}
              onPointerLeave={() => api.current?.focus(-1)}
              onFocus={() => api.current?.focus(o.id)}
              onBlur={() => api.current?.focus(-1)}
            >
              <span className="det-label">{o.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ScanRoom;
