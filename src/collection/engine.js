/* One renderer, one canvas. Page sections register their elements in `reg`; the engine draws into whichever are on screen. */
import * as T from 'three';
import { palettes } from '../data/palettes';
import { makeEnv, makeLights, LIGHTS } from './studio.js';
import { builders, STOPS } from './models/index.js';
import { fitPoints, fitDistance } from './fit.js';
import { clamp, ss, mix, shadowBlob } from './common.js';

const KEYS = Object.keys(builders);
const [BB, ANG, HR, HT, REC] = KEYS;
const pause = () => new Promise((r) => setTimeout(r, 0));

/* x, z, scale, turn */
const STILL = {
  wide: { [ANG]: [-2.65, -0.55, 1.0, 0.34], [BB]: [-0.35, 0.5, 1.08, -0.6], [HR]: [1.4, -0.8, 1.06, -0.28], [REC]: [3.35, 0.05, 1.0, -0.12], [HT]: [2.2, 1.15, 0.56, -0.24] },
  tall: { [ANG]: [-1.05, -1.6, 0.86, 0.28], [HR]: [1.15, -1.5, 0.86, -0.25], [BB]: [-0.1, 0.15, 1.0, -0.55], [REC]: [1.3, 1.45, 0.72, -0.15], [HT]: [-1.15, 1.6, 0.54, 0.22] },
};
const LINE = {
  wide: { [BB]: [-3.95, 0, 0.82, -0.6], [ANG]: [-1.95, 0, 0.74, 0.34], [HR]: [0.1, 0, 0.82, -0.25], [HT]: [2.05, 0, 0.64, -0.15], [REC]: [3.95, 0, 1.0, -0.1] },
  tall: { [BB]: [-1.1, -2.3, 0.85, -0.6], [ANG]: [1.15, -2.3, 0.74, 0.3], [HR]: [-1.45, 1.6, 0.62, -0.25], [HT]: [0.02, 1.6, 0.48, -0.15], [REC]: [1.45, 1.6, 0.74, -0.1] },
};

export async function createCollection(host, reg, paletteKey, signal) {
  const canvas = document.createElement('canvas');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  host.appendChild(canvas);
  const phone = matchMedia('(max-width: 820px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone.matches ? 1.5 : 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.autoClear = false;

  const scene = new T.Scene();
  const lights = makeLights(scene);
  Object.assign(lights.key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  const camera = new T.PerspectiveCamera(22, 1, 0.1, 120);
  const veilMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthTest: false, depthWrite: false, toneMapped: false });
  const veilGeo = new T.PlaneGeometry(2, 2), veilScene = new T.Scene(), veilCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  veilScene.add(new T.Mesh(veilGeo, veilMat));

  let envRT = null, raf = 0, dead = false;
  const destroy = () => {
    dead = true;
    cancelAnimationFrame(raf);
    scene.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); }
    });
    veilGeo.dispose(); veilMat.dispose(); envRT?.dispose();
    renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
  };

  /* build one object at a time so the page stays responsive */
  const items = {};
  for (const k of KEYS) {
    await pause();
    if (signal.aborted) { destroy(); return null; }
    const model = builders[k]();
    const holder = new T.Group();
    scene.add(holder);
    holder.add(model.root);
    /* frame each of the five stops once */
    const fits = STOPS.map((stop, n) => { model.pose(...stop); return fitPoints(model.root, ...model.views[n]); });
    model.pose(0);
    if (model.shadow) model.shadow.visible = false;
    model.root.position.y = model.lift;
    holder.updateMatrixWorld(true);
    const box = new T.Box3(), tmp = new T.Box3();
    holder.traverse((m) => {
      if (!m.isMesh || m.userData.shadow !== undefined || !m.visible) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      box.union(tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
    });
    if (model.shadow) model.shadow.visible = true;
    items[k] = { model, holder, fits, box, up: 0 };
  }
  const hatFloor = shadowBlob(3, 3, 0.24, items[BB].holder, 0, 0, 0.004);

  let theme = LIGHTS[paletteKey], W = 0, H = 0, top = 0, lastInput = performance.now(), phase = 0, energy = 1, prev = 0, pointerX = 0, pointerY = 0;

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; top = canvas.getBoundingClientRect().top;
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone.matches ? 1.5 : 2));
    renderer.setSize(W, H, false);
  }
  const wake = () => { lastInput = performance.now(); if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); };

  function setTheme(key) {
    theme = LIGHTS[key];
    envRT?.dispose();
    envRT = makeEnv(renderer, theme.env);
    scene.environment = envRT.texture;
    renderer.setClearColor(palettes[key].paper);
    veilMat.color.set(palettes[key].paper);
    renderer.toneMappingExposure = theme.exposure;
    lights.key.color.set(theme.keyLight);
    lights.rim.color.set(theme.rimLight);
    scene.traverse((o) => {
      if (o.userData.shadow === undefined) return;
      o.material.color.set(theme.shadow);
      o.material.opacity = Math.min(0.7, o.userData.shadow * theme.sh);
    });
    /* draw now, so a theme transition captures the new stage */
    cancelAnimationFrame(raf); raf = 0; lastInput = performance.now();
    frame(performance.now());
  }

  const view = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.bottom <= top || r.top >= top + H || !r.width) return null;
    renderer.setViewport(r.left, top + H - r.bottom, r.width, r.height);
    renderer.setScissor(r.left, top + H - r.bottom, r.width, r.height);
    renderer.setScissorTest(true);
    return r;
  };
  const v = new T.Vector3(), centre = new T.Vector3();
  const project = (p, r) => { v.copy(p).project(camera); return [(v.x + 1) / 2 * r.width, (1 - v.y) / 2 * r.height, v.z]; };

  const aim = (at, dist, yaw, pitch) => {
    camera.position.set(at.x + Math.sin(yaw) * Math.cos(pitch) * dist, at.y + Math.sin(pitch) * dist, at.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(at);
    camera.updateMatrixWorld();
  };
  const boxed = (aspect, at, hw, hh, yaw, pitch) => {
    const t = Math.tan(camera.fov * Math.PI / 360);
    camera.aspect = aspect; camera.updateProjectionMatrix();
    aim(at, Math.max(hh / t, hw / (t * aspect)), yaw, pitch);
  };

  function place(layout, dt, lifted) {
    KEYS.forEach((k) => {
      const it = items[k], [x, z, s, turn] = layout[k], on = lifted(k) ? 1 : 0;
      it.up += (on - it.up) * (reduce.matches ? 1 : Math.min(1, dt * 9));
      if (Math.abs(on - it.up) > 0.004) lastInput = Math.max(lastInput, performance.now() - 4000);
      it.model.pose(0);
      it.holder.visible = true;
      it.holder.position.set(x, 0, z);
      it.holder.scale.setScalar(s);
      it.model.root.rotation.y = turn;
      it.model.root.position.y = it.model.lift + it.up * 0.22;
      if (it.model.shadow && k === BB) it.model.shadow.visible = false;
    });
    hatFloor.visible = true;
  }

  function drawStill(r, dt) {
    const s = reg.still, tall = r.width < 700, move = !reduce.matches;
    place(STILL[tall ? 'tall' : 'wide'], dt, (k) => k === s.active);
    const drift = move ? Math.sin(phase * 0.22) * 0.07 : 0;
    if (move) KEYS.forEach((k, i) => { if (k !== BB) items[k].model.root.rotation.y += Math.sin(phase * 0.3 + i * 1.7) * 0.05; });
    if (tall) boxed(r.width / r.height, centre.set(0, 0.75, 0), 2.45, 1.9, drift + (move ? pointerX * 0.07 : 0), 0.36);
    else boxed(r.width / r.height, centre.set(0.05, 0.86, 0), 4.35, 1.45, drift + (move ? pointerX * 0.08 : 0), 0.23 + (move ? pointerY * 0.025 : 0));
    renderer.render(scene, camera);
    KEYS.map((k) => [k, project(items[k].holder.position, r)[2]]).sort((a, b) => b[1] - a[1]).forEach(([k], z) => {
      const it = items[k], b = it.box, button = s.buttons[k], tip = s.tips[k];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? b.max.x : b.min.x, (i & 2 ? b.max.y : b.min.y) + it.up * 0.22, i & 4 ? b.max.z : b.min.z).applyMatrix4(it.holder.matrixWorld);
        const [x, y] = project(v, r);
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      if (!button || !tip) return;
      const w = Math.max(44, (x1 - x0) * 0.94), h = Math.max(44, (y1 - y0) * 0.94), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      Object.assign(button.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${cx - w / 2}px, ${cy - h / 2}px)`, zIndex: z + 1 });
      tip.classList.toggle('on', s.active === k);
      const half = tip.offsetWidth / 2 + 8;
      tip.style.left = `${clamp(cx, half, r.width - half)}px`;
      tip.style.top = `${Math.max(tip.offsetHeight + 4, y0 - 4)}px`;
    });
  }

  function drawSkills(r, dt) {
    const s = reg.skills, tall = r.width < 700, lit = s.lit;
    place(LINE[tall ? 'tall' : 'wide'], dt, (k) => !!lit && lit.includes(k));
    if (tall) boxed(r.width / r.height, centre.set(0, 0.45, -0.3), 2.35, 2.55, 0, 0.56);
    else boxed(r.width / r.height, centre.set(0, 0.76, 0), 5.45, 1.4, 0, 0.2);
    renderer.render(scene, camera);
    if (lit) {
      for (const k of KEYS) items[k].holder.visible = !lit.includes(k);
      renderer.render(veilScene, veilCam);
      renderer.clearDepth();
      for (const k of KEYS) items[k].holder.visible = lit.includes(k);
      renderer.render(scene, camera);
      for (const k of KEYS) items[k].holder.visible = true;
    }
    for (const k of KEYS) {
      const name = s.names[k], it = items[k];
      if (!name) continue;
      v.copy(it.holder.position);
      v.z += (k === ANG ? 0.62 : k === REC ? 0.9 : k === BB ? 1.15 : 0.35) * it.holder.scale.x;
      const [x, y] = project(v, r);
      name.style.left = `${clamp(x, 56, r.width - 56)}px`;
      name.style.top = `${Math.min(r.height - 36, y + 8)}px`;
      name.classList.toggle('hit', !!lit && lit.includes(k));
    }
  }

  /* one project coming apart. s runs 0..4: closed, design, code, AI model, result */
  function drawStory(k, story) {
    const { section, pin, stage, screen, svg, path, dot } = story;
    const box = section.getBoundingClientRect();
    if (box.bottom <= top || box.top >= top + H) return;
    const total = section.offsetHeight - pin.offsetHeight;
    const s = clamp(((parseFloat(getComputedStyle(pin).top) || 0) - box.top) / total) * 4;
    const i = Math.min(3, Math.floor(s)), f = s - i;
    const t = reduce.matches ? Math.round(f) : ss(0.14, 0.78, f);
    const now = Math.round(s);
    if (now !== story.step) { story.step = now; story.onStep(now); }
    const pose = STOPS[i].map((a, j) => mix(a, STOPS[i + 1][j], t));
    const design = pose[1];
    if (screen) { screen.style.opacity = design; screen.style.transform = `translateY(${(1 - design) * 28}px)`; }
    const r = view(stage);
    if (!r) return;

    const it = items[k], { model } = it;
    for (const o of KEYS) items[o].holder.visible = o === k;
    it.holder.position.set(0, 0, 0); it.holder.scale.setScalar(1);
    model.root.position.y = 0; model.root.rotation.y = 0;
    if (model.shadow) model.shadow.visible = true;
    hatFloor.visible = false;
    model.pose(...pose);

    const tall = phone.matches;
    /* leave room for the website screen at the design step */
    const sw = screen ? screen.offsetWidth : 0;
    const wf = tall ? 1 : 1 - design * Math.max(0, Math.min(0.6, (sw + 90) / r.width));
    const hf = tall ? 1 - 0.42 * design : 1;
    const a = it.fits[i], b = it.fits[i + 1];
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    const dist = mix(fitDistance(a, camera, wf, hf), fitDistance(b, camera, wf, hf), t) * (tall ? 1.05 : 1.14);
    centre.lerpVectors(a.centre, b.centre, t);
    const wob = reduce.matches ? 0 : Math.sin(phase * 0.25) * 0.03 + pointerX * 0.04;
    aim(centre, dist, mix(model.views[i][0], model.views[i + 1][0], t) + wob, mix(model.views[i][1], model.views[i + 1][1], t));
    camera.setViewOffset(r.width, r.height, (1 - wf) / 2 * r.width, (1 - hf) / 2 * r.height, r.width, r.height);
    renderer.render(scene, camera);

    const anchor = model.anchors[now];
    const heading = story.headings[now - 1];
    const show = anchor && heading && Math.abs(s - now) < 0.25;
    svg.style.opacity = show ? 1 : 0;
    if (show) {
      const pr = pin.getBoundingClientRect(), h = heading.getBoundingClientRect(), col = story.words.getBoundingClientRect();
      v.copy(anchor[1]);
      anchor[0].localToWorld(v);
      const [ax, ay] = project(v, r);
      const x = ax + r.left - pr.left, y = ay + r.top - pr.top;
      if (tall) path.setAttribute('d', `M${x} ${Math.max(y, col.top - pr.top - 8)} L${x} ${y}`);
      else {
        const sy = h.top - pr.top + h.height / 2, sx = h.right - pr.left + 16;
        path.setAttribute('d', `M${sx} ${sy} L${Math.max(sx, col.right - pr.left + 20)} ${sy} L${x} ${y}`);
      }
      dot.setAttribute('cx', x); dot.setAttribute('cy', y);
    }
    camera.clearViewOffset();
    model.pose(0);
  }

  function frame(now) {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.05, (now - (prev || now)) / 1000) || 0.016;
    const gap = Math.min(0.5, (now - (prev || now)) / 1000) || 0.016;
    prev = now;
    const idle = performance.now() - lastInput > 7000;
    energy += ((idle || reduce.matches ? 0 : 1) - energy) * Math.min(1, gap * 1.5);
    phase += dt * energy;
    if (W !== canvas.clientWidth || H !== canvas.clientHeight) size();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W, H);
    renderer.clear();
    let r, seen = false;
    if ((r = view(reg.still?.el))) { drawStill(r, dt); seen = true; }
    for (const [k, story] of reg.stories) { drawStory(k, story); if (!seen) { const b = story.section.getBoundingClientRect(); seen = b.bottom > top && b.top < top + H; } }
    if ((r = view(reg.skills?.el))) drawSkills(r, dt);
    const moving = !reduce.matches && seen && (!idle || energy > 0.02);
    if ((moving || performance.now() - lastInput < 700) && !document.hidden) raf = requestAnimationFrame(frame);
    else prev = 0;
  }

  const on = (target, type, fn) => target.addEventListener(type, fn, { passive: true, signal });
  on(window, 'pointermove', (e) => { pointerX = e.clientX / innerWidth * 2 - 1; pointerY = e.clientY / innerHeight * 2 - 1; wake(); });
  on(window, 'scroll', wake);
  on(window, 'keydown', wake);
  on(window, 'resize', () => { size(); wake(); });
  on(document, 'visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); });
  canvas.addEventListener('webglcontextlost', (e) => { if (!dead) { e.preventDefault(); reg.onLost?.(); } }, { signal });
  signal.addEventListener('abort', destroy, { once: true });

  size();
  setTheme(paletteKey);
  return { setTheme, wake };
}
