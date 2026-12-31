import { useEffect, useRef, useState } from "react";
import useReducedMotion from "../components/study/useReducedMotion";

const types = [
  { key: "window", one: "window", label: "Windows" },
  { key: "door", one: "door", label: "Doors" },
  { key: "vent", one: "AC vent", label: "AC vents" },
  { key: "smoke", one: "smoke detector", label: "Detectors" },
  { key: "cabinet", one: "cabinet", label: "Cabinets" },
  { key: "switch", one: "light switch", label: "Switches" },
  { key: "outlet", one: "outlet", label: "Outlets" },
];

// Sample items and sample scores. Ids match the objects in inspectScene.js
const items = [
  ["window1", "Window 1", "North wall, left", 0.97],
  ["window2", "Window 2", "North wall, center", 0.98],
  ["window3", "Window 3", "North wall, right", 0.94],
  ["door1", "Door 1", "East wall, right", 0.96],
  ["door2", "Door 2", "South wall, right", 0.95],
  ["vent1", "AC vent 1", "Ceiling, near the left window", 0.91],
  ["vent2", "AC vent 2", "Ceiling, above the desk", 0.89],
  ["vent3", "AC vent 3", "Ceiling, south side", 0.54],
  ["smoke1", "Smoke detector", "Ceiling, center", 0.86],
  ["cabinet1", "Base cabinet 1", "West wall, left", 0.93],
  ["cabinet2", "Base cabinet 2", "West wall, right", 0.92],
  ["switch1", "Light switch 1", "East wall, beside Door 1", 0.88],
  ["switch2", "Light switch 2", "South wall, beside Door 2", 0.84],
  ["outlet1", "Outlet 1", "North wall, far left", 0.82],
  ["outlet2", "Outlet 2", "East wall, left", 0.47],
  ["outlet3", "Outlet 3", "West wall, above the counter", 0.87],
].map(([id, name, where, score]) => ({ id, name, where, score, type: id.replace(/\d+$/, "") }));
const low = (i) => i.score < 0.6;

const START = { yaw: 0.22, pitch: 0.02 };
const LIMIT = 0.75;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const report = (marks) => {
  const lines = items.map((it, i) => {
    const state = marks[it.id] === "ok" ? "Confirmed" : marks[it.id] === "flag" ? "Flagged" : "Not reviewed";
    return `${i + 1}. ${it.name} | ${it.where} | score ${it.score.toFixed(2)}${low(it) ? " (needs a look)" : ""} | ${state}`;
  });
  return ["Inspection list (sample room, sample scores)", "", ...lines, "", `Totals: ${totals()}`].join("\n");
};
const totals = () =>
  types
    .map((t) => {
      const n = items.filter((i) => i.type === t.key).length;
      const word = n === 1 ? t.one : t.key === "switch" ? "light switches" : `${t.one}s`;
      return `${n} ${word}`;
    })
    .join(", ");

const arrow = "flex h-11 w-11 items-center justify-center rounded-full bg-night/80 text-xl text-onNight transition hover:bg-night active:scale-[0.97]";

const InspectRoom = () => {
  const reduced = useReducedMotion();
  const viewer = useRef(null);
  const canvas = useRef(null);
  const boxes = useRef({});
  const api = useRef(null);
  const [status, setStatus] = useState("loading");
  const [found, setFound] = useState(() => new Set());
  const [marks, setMarks] = useState({});
  const [filter, setFilter] = useState(null);
  const [selected, setSelected] = useState(null);
  const [copied, setCopied] = useState("");
  const view = useRef({ filter, selected, reduced });

  useEffect(() => {
    view.current = { filter, selected, reduced };
    api.current?.wake();
  }, [filter, selected, reduced]);

  useEffect(() => {
    const el = viewer.current;
    const host = canvas.current;
    let dead = false;
    let started = false;
    let visible = false;
    let cleanup = () => {};

    const fail = () => {
      setStatus("failed");
      setFound(new Set(items.map((i) => i.id)));
    };

    const start = async () => {
      started = true;
      let THREE, mod, renderer;
      try {
        [THREE, mod] = await Promise.all([import("three"), import("./inspectScene")]);
        if (dead) return;
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
      } catch {
        if (!dead) fail();
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "block h-full w-full";
      host.appendChild(renderer.domElement);
      const room = mod.createRoom(renderer);
      const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 30);
      camera.position.set(...mod.EYE);
      camera.rotation.order = "YXZ";

      const cam = { ...START };
      let goal = null;
      let touched = false;
      let frame = 0;
      let last = 0;
      let clock = 0;
      const seen = new Set();
      const ray = new THREE.Raycaster();
      const v = new THREE.Vector3();
      const dir = new THREE.Vector3();
      let shown = [];

      // Five points on the face of the item that looks at the camera
      const samples = (b) => {
        const size = b.getSize(new THREE.Vector3());
        const mid = b.getCenter(new THREE.Vector3());
        const thin = size.x < size.y && size.x < size.z ? "x" : size.y < size.z ? "y" : "z";
        const [a, c] = ["x", "y", "z"].filter((k) => k !== thin);
        mid[thin] = camera.position[thin] > mid[thin] ? b.max[thin] : b.min[thin];
        return [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => {
          const p = mid.clone();
          p[a] += i * size[a] * 0.32;
          p[c] += j * size[c] * 0.32;
          return p;
        });
      };
      const points = Object.fromEntries(Object.entries(room.bounds).map(([id, b]) => [id, samples(b)]));

      const onScreen = (p) => {
        v.copy(p).applyMatrix4(camera.matrixWorldInverse);
        if (v.z > -0.1) return false;
        v.applyMatrix4(camera.projectionMatrix);
        return Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98;
      };
      const clear = (id, p) => {
        const dist = dir.copy(p).sub(camera.position).length();
        ray.set(camera.position, dir.normalize());
        ray.far = dist - 0.03;
        const hit = ray.intersectObjects(room.solids, false)[0];
        return !hit || hit.object.userData.item === id;
      };

      // Exact 2D box around the eight projected corners, or null if not really in view
      const boxOf = (id, w, h) => {
        const b = room.bounds[id];
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0; i < 8; i++) {
          v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(camera.matrixWorldInverse);
          if (v.z > -0.1) return null;
          v.applyMatrix4(camera.projectionMatrix);
          const x = ((v.x + 1) / 2) * w;
          const y = ((1 - v.y) / 2) * h;
          x0 = Math.min(x0, x); x1 = Math.max(x1, x);
          y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        const cx0 = Math.max(x0, 2), cy0 = Math.max(y0, 2), cx1 = Math.min(x1, w - 2), cy1 = Math.min(y1, h - 2);
        if (cx1 <= cx0 || cy1 <= cy0 || (cx1 - cx0) * (cy1 - cy0) < 0.6 * (x1 - x0) * (y1 - y0)) return null;
        let visiblePoints = 0;
        for (const p of points[id]) if (onScreen(p) && clear(id, p)) visiblePoints++;
        if (visiblePoints < 3) return null;
        return { id, x: cx0 - 3, y: cy0 - 3, w: cx1 - cx0 + 6, h: cy1 - cy0 + 6 };
      };

      const overlay = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        const { filter, selected } = view.current;
        let fresh = false;
        shown = [];
        const taken = [];
        // The selected item gets first pick of label space, then the big ones
        const list = items
          .map((it) => boxOf(it.id, w, h))
          .map((b, i) => {
            const node = boxes.current[items[i].id];
            if (!b) {
              node.dataset.on = "false";
              return null;
            }
            if (!seen.has(b.id)) {
              seen.add(b.id);
              fresh = true;
            }
            if (filter && items[i].type !== filter) {
              node.dataset.on = "false";
              return null;
            }
            return b;
          })
          .filter(Boolean)
          .sort((a, b) => (b.id === selected) - (a.id === selected) || b.w * b.h - a.w * a.h);
        for (const b of list) {
          const node = boxes.current[b.id];
          node.dataset.on = "true";
          Object.assign(node.style, { transform: `translate(${b.x}px, ${b.y}px)`, width: `${b.w}px`, height: `${b.h}px` });
          shown.push(b);
          const tag = node.firstChild;
          const tw = tag.offsetWidth;
          const th = tag.offsetHeight;
          const x = clamp(b.x, 4, w - tw - 4);
          const spot = [b.y - th - 3, b.y + b.h + 3, b.y + 4, b.y - 2 * th - 6, b.y + b.h + th + 6].find(
            (y) => y >= 4 && y + th <= h - 56 && !taken.some((t) => x < t.x + t.w && x + tw > t.x && y < t.y + t.h && y + th > t.y)
          );
          tag.style.visibility = spot === undefined ? "hidden" : "visible";
          if (spot === undefined) continue;
          taken.push({ x, y: spot, w: tw, h: th });
          tag.style.transform = `translate(${x - b.x}px, ${spot - b.y}px)`;
        }
        if (fresh) setFound(new Set(seen));
      };

      const draw = (now) => {
        frame = 0;
        if (!visible) return;
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
        last = now;
        const { reduced } = view.current;
        let again = false;
        if (goal) {
          const k = reduced ? 1 : 1 - Math.exp(-dt * 9);
          cam.yaw += (goal.yaw - cam.yaw) * k;
          cam.pitch += (goal.pitch - cam.pitch) * k;
          if (Math.abs(goal.yaw - cam.yaw) + Math.abs(goal.pitch - cam.pitch) < 0.002) {
            Object.assign(cam, goal);
            goal = null;
          } else again = true;
        } else if (!touched && !reduced) {
          clock += dt;
          cam.yaw = START.yaw + Math.sin(clock * 0.22) * 0.34;
          again = true;
        }
        camera.rotation.set(cam.pitch, cam.yaw, 0);
        camera.updateMatrixWorld();
        renderer.render(room.scene, camera);
        overlay();
        if (again) wake();
      };
      const wake = () => {
        if (visible) frame ||= requestAnimationFrame(draw);
      };

      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const across = w < 640 ? 66 : 88;
        camera.fov = clamp((2 * Math.atan(Math.tan((across * Math.PI) / 360) / camera.aspect) * 180) / Math.PI, 48, 76);
        camera.updateProjectionMatrix();
        wake();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      const lost = (e) => {
        e.preventDefault();
        fail();
      };
      renderer.domElement.addEventListener("webglcontextlost", lost);

      api.current = {
        wake,
        look(dyaw, dpitch, ease) {
          touched = true;
          const from = ease && goal ? goal : cam;
          const next = { yaw: from.yaw + dyaw, pitch: clamp(from.pitch + dpitch, -LIMIT, LIMIT) };
          if (ease) goal = next;
          else {
            goal = null;
            Object.assign(cam, next);
          }
          wake();
        },
        turnTo(id) {
          touched = true;
          const c = room.bounds[id].getCenter(new THREE.Vector3()).sub(camera.position);
          let yaw = Math.atan2(-c.x, -c.z);
          yaw += Math.round((cam.yaw - yaw) / (Math.PI * 2)) * Math.PI * 2; // shortest way round
          goal = { yaw, pitch: clamp(Math.atan2(c.y, Math.hypot(c.x, c.z)), -LIMIT, LIMIT) };
          wake();
        },
        hit: (x, y) => shown.filter((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]?.id,
      };

      cleanup = () => {
        cancelAnimationFrame(frame);
        ro.disconnect();
        renderer.domElement.removeEventListener("webglcontextlost", lost);
        room.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
        api.current = null;
      };
      setStatus("ready");
      resize();
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !started) start();
      else if (visible) api.current?.wake();
    });
    io.observe(el);
    return () => {
      dead = true;
      io.disconnect();
      cleanup();
    };
  }, []);

  // Drag to look. touch-action: pan-y leaves vertical swipes to the page
  const drag = useRef(null);
  const down = (e) => {
    if (e.button || e.target.closest("button")) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    d.moved += Math.abs(dx) + Math.abs(dy);
    if (d.moved > 4) api.current?.look(dx * 0.0042, e.pointerType === "touch" ? 0 : dy * 0.0036);
  };
  const up = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved > 4) return;
    const r = e.currentTarget.getBoundingClientRect();
    const id = api.current?.hit(e.clientX - r.left, e.clientY - r.top);
    if (id) setSelected(id);
  };
  const steps = { ArrowLeft: [0.26, 0], ArrowRight: [-0.26, 0], ArrowUp: [0, 0.16], ArrowDown: [0, -0.16] };
  const key = (e) => {
    if (!steps[e.key] || !api.current) return;
    e.preventDefault();
    api.current.look(...steps[e.key], true);
  };

  const pick = (id) => {
    setSelected(id);
    if (!api.current) return;
    api.current.turnTo(id);
    const r = viewer.current.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) viewer.current.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  };
  const mark = (id, value) => setMarks((m) => ({ ...m, [id]: m[id] === value ? undefined : value }));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report(marks));
      setCopied("Copied.");
    } catch {
      setCopied(report(marks));
    }
  };

  const all = found.size === items.length;
  const confirmed = Object.values(marks).filter((m) => m === "ok").length;
  const flagged = Object.values(marks).filter((m) => m === "flag").length;
  const rows = types.flatMap((t) => items.filter((i) => i.type === t.key && found.has(i.id) && (!filter || filter === i.type)));
  const hidden = items.filter((i) => !found.has(i.id) && (!filter || filter === i.type)).length;
  const chip = (on) =>
    `min-h-[44px] rounded-full border px-4 text-[15px] font-semibold transition active:scale-[0.97] ${on ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-ink"}`;
  const act = (on, tone) =>
    `min-h-[44px] min-w-[44px] rounded-full border px-3 text-[13px] font-semibold transition active:scale-[0.97] ${on ? tone : "border-line text-ink hover:border-ink"}`;

  return (
    <div>
      <p className="-mt-4 mb-6 max-w-[70ch] text-[15px]">A sample room I built in 3D, with sample scores. The real detector and its output belong to the company.</p>
      <div role="group" aria-label="Filter by type" className="mb-4 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!filter} onClick={() => setFilter(null)} className={chip(!filter)}>All</button>
        {types.map((t) => (
          <button key={t.key} type="button" aria-pressed={filter === t.key} onClick={() => setFilter((f) => (f === t.key ? null : t.key))} className={chip(filter === t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:h-[clamp(32rem,calc(100svh-19rem),46rem)] lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-6">
        {status !== "failed" && (
          <div
            ref={viewer}
            role="application"
            tabIndex={0}
            aria-label="3D sample room. Drag or use the arrow keys to look around."
            data-snap="off"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={key}
            className="relative h-[clamp(24rem,68svh,34rem)] cursor-grab touch-pan-y select-none overflow-hidden rounded-lg bg-[#b9b6af] active:cursor-grabbing lg:h-full"
          >
            <div ref={canvas} className="absolute inset-0" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {items.map((it) => (
                <span
                  key={it.id}
                  ref={(n) => (boxes.current[it.id] = n)}
                  className="det"
                  data-on="false"
                  style={{
                    "--det": selected === it.id ? "rgb(var(--accentText))" : "#101828",
                    "--len": selected === it.id ? "22px" : "9px",
                    filter: "drop-shadow(0 0 1.5px #fff)",
                    boxShadow: selected === it.id ? "0 0 0 2px rgb(var(--accentText))" : undefined,
                  }}
                >
                  <span className={`absolute left-0 top-0 whitespace-nowrap rounded-[3px] px-1.5 py-0.5 font-mono text-[13px] font-medium ${selected === it.id ? "bg-accentText text-paper" : "bg-ink/90 text-paper"}`}>
                    {it.name} {it.score.toFixed(2)}
                  </span>
                </span>
              ))}
            </div>
            {status === "loading" && <p className="absolute inset-0 flex items-center justify-center text-[15px] font-semibold text-[#14161a]">Building the room...</p>}
            <div className="absolute bottom-3 right-3 flex gap-1.5">
              {[["ArrowLeft", "Look left", "←"], ["ArrowUp", "Look up", "↑"], ["ArrowDown", "Look down", "↓"], ["ArrowRight", "Look right", "→"]].map(([k, label, glyph]) => (
                <button key={k} type="button" data-snap="off" aria-label={label} onClick={() => api.current?.look(...steps[k], true)} className={arrow}>{glyph}</button>
              ))}
            </div>
          </div>
        )}

        <div className={`flex min-h-0 flex-col border-t-4 border-ink ${status === "failed" ? "lg:col-span-2" : ""}`}>
          <div className="flex items-baseline justify-between gap-3 pt-3">
            <h2 className="font-slab text-2xl font-extrabold">Inspection list</h2>
            <p aria-live="polite" className="font-slab text-2xl font-extrabold">
              {found.size} <span className="text-[15px] font-semibold text-stone">of {items.length} found</span>
            </p>
          </div>
          <div aria-hidden="true" className="mt-2 h-1.5 bg-line">
            <div className="h-full bg-accentText transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(found.size / items.length) * 100}%` }} />
          </div>
          {status === "failed" && <p className="pt-3 text-[15px]">The 3D view could not start in this browser, so here is the whole list.</p>}
          {all && (
            <div className="pt-3">
              <p className="text-[15px] font-semibold">All {items.length} found: {totals()}. {confirmed} confirmed, {flagged} flagged.</p>
              <button type="button" onClick={copy} className="btn-primary mt-2 active:scale-[0.97]">Copy inspection list</button>
              <span role="status" className="ml-3 text-[15px] font-semibold">{copied === "Copied." ? copied : ""}</span>
              {copied && copied !== "Copied." && (
                <textarea readOnly aria-label="Inspection list, copy it by hand" value={copied} rows={5} onFocus={(e) => e.target.select()} className="mt-2 w-full border border-line bg-paper p-2 font-mono text-[13px]" />
              )}
            </div>
          )}
          <ul tabIndex={0} aria-label="Items found" className="mt-2 max-h-[30rem] min-h-0 flex-1 overflow-y-auto lg:max-h-none">
            {rows.map((it) => (
              <li key={it.id} className={`flex items-center gap-2 border-b border-line py-1.5 pr-1 transition-colors ${selected === it.id ? "bg-ink/[0.07]" : ""}`}>
                <button type="button" aria-pressed={selected === it.id} onClick={() => pick(it.id)} data-snap="off" className={`min-h-[52px] min-w-0 flex-1 border-l-4 pl-2 text-left active:scale-[0.97] ${selected === it.id ? "border-accentText" : "border-transparent"}`}>
                  <span className="block text-[15px] font-semibold">
                    {it.name} <span className="font-mono text-[13px] text-stone">{it.score.toFixed(2)}</span>
                  </span>
                  <span className="block text-[13px] text-stone">{it.where}</span>
                  {low(it) && <span className="block text-[13px] font-semibold text-accentText">Needs a look</span>}
                </button>
                <button type="button" aria-pressed={marks[it.id] === "ok"} aria-label={`Confirm ${it.name}`} onClick={() => mark(it.id, "ok")} className={act(marks[it.id] === "ok", "border-ink bg-ink text-paper")}>
                  {marks[it.id] === "ok" ? "Confirmed" : "Confirm"}
                </button>
                <button type="button" aria-pressed={marks[it.id] === "flag"} aria-label={`Flag ${it.name}`} onClick={() => mark(it.id, "flag")} className={act(marks[it.id] === "flag", "border-accentText bg-accentText text-paper")}>
                  {marks[it.id] === "flag" ? "Flagged" : "Flag"}
                </button>
              </li>
            ))}
            {hidden > 0 && <li className="py-3 text-[15px] font-semibold">{hidden} more to find. Look around the room.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default InspectRoom;
