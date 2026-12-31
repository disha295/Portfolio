import * as T from 'three';
import { C, clamp, ss, mix, porcelain, matte, satin, metal, mesh, grid, pad, sweep, lathe, shadowBlob } from '../common.js';

const A = 0.98, B = 1.16, H = 0.96;
const lin = (h) => new T.Color(h).toArray();

const front = (th) => Math.pow(Math.max(0, Math.cos(th)), 4);
const back = (th) => Math.pow(Math.max(0, -Math.cos(th)), 6);
const brimW = (th) => 0.115 + 0.27 * front(th) + 0.07 * back(th);
const baseY = (th) => 0.075 * Math.pow(Math.sin(th), 2);
const brimDrop = (th) => 0.085 * front(th) + 0.04 * back(th);
const n2 = (th) => { const x = Math.sin(th) / A, z = Math.cos(th) / B, l = Math.hypot(x, z); return [x / l, z / l]; };

/* bare dome: u 0 = crown, 1 = base */
function dome(th, u) {
  const ph = u * Math.PI / 2;
  const r = Math.pow(Math.sin(ph), 0.9);
  const y = H * Math.pow(Math.max(Math.cos(ph), 0), 0.8) + baseY(th) * Math.pow(r, 4);
  return new T.Vector3(A * Math.sin(th) * r, y, B * Math.cos(th) * r);
}
function domeFrame(th, u) {
  const p = dome(th, u);
  const a = dome(th + 0.002, u).sub(dome(th - 0.002, u));
  const b = dome(th, Math.min(u + 0.002, 1)).sub(dome(th, u - 0.002));
  const n = new T.Vector3().crossVectors(b, a).normalize();
  if (n.dot(new T.Vector3(p.x, p.y + 0.1, p.z)) < 0) n.negate();
  return { p, n };
}
const plate = (d, half, soft) => 1 - ss(half - soft, half + soft, Math.abs(d));

function raise(th, u) {
  const p = dome(th, u);
  const f = Math.max(0, Math.cos(th));
  const end = 1 - ss(mix(0.82, 0.62, f), mix(0.92, 0.76, f), u);
  const centre = 0.052 * plate(p.x, 0.135, 0.04) * end + 0.014 * plate(p.x, 0.045, 0.022) * end;
  const side = 0.03 * plate(Math.abs(p.x) - 0.43, 0.055, 0.035) * (1 - ss(0.58, 0.8, u));
  const belt = 0.02 * plate(u - 0.935, 0.045, 0.012);
  return { h: centre + side + belt, stripe: plate(p.x, 0.043, 0.008) * end };
}

function shellGeometry() {
  const N = 460, T0 = 0.0275;
  const prof = [];
  const DU = 180;
  for (let j = 0; j <= DU; j++) prof.push({ k: 'dome', u: j / DU });
  for (let j = 1; j <= 8; j++) prof.push({ k: 'fil', a: j / 8 * Math.PI / 2 });
  for (let j = 1; j <= 24; j++) prof.push({ k: 'top', s: j / 24 });
  for (let j = 1; j <= 12; j++) prof.push({ k: 'lip', a: Math.PI / 2 - j / 12 * Math.PI });
  for (let j = 1; j <= 14; j++) prof.push({ k: 'under', s: 1 - j / 14 });
  for (let j = 0; j <= 6; j++) prof.push({ k: 'turn', s: j / 6 });
  for (let j = 70; j >= 0; j--) prof.push({ k: 'in', u: j / 70 });
  const white = lin(C.white), pale = lin(C.pale), inner = lin(C.inner), innerDark = lin('#4f5a78');
  const FR = 0.042;
  const at = (i, j) => {
    const th = i / N * Math.PI * 2, P = prof[j];
    const [nx, nz] = n2(th), yb = baseY(th), w = brimW(th), dr = brimDrop(th);
    const rim = dome(th, 1);
    const out = (o, y) => [rim.x + nx * o, y, rim.z + nz * o];
    const topY = (o) => yb - FR - dr * Math.pow(clamp((o - FR) / (w - FR)), 1.7);
    if (P.k === 'dome') {
      if (j === 0) return [0, H + raise(0, 0).h, 0];
      const { p, n } = domeFrame(th, P.u);
      return p.addScaledVector(n, raise(th, P.u).h).toArray();
    }
    if (P.k === 'fil') return out(FR * (1 - Math.cos(P.a)), yb - FR * Math.sin(P.a));
    if (P.k === 'top') { const o = mix(FR, w, P.s); return out(o, topY(o)); }
    if (P.k === 'lip') return out(w + T0 * Math.cos(P.a), topY(w) - T0 + T0 * Math.sin(P.a));
    if (P.k === 'under') { const o = mix(0.0, w, P.s); return out(o, topY(Math.max(o, FR)) - 2 * T0); }
    if (P.k === 'turn') return out(-0.06 * P.s, yb - FR - 2 * T0 + 0.03 * P.s * P.s);
    if (P.u === 0) return [0, H - 0.07, 0];
    const p = dome(th, P.u);
    const s = ss(0.85, 1, P.u), k = mix(0.93, 0.94, s);
    return [p.x * k, mix(p.y - 0.07, yb - FR - 2 * T0 + 0.03, ss(0.93, 1, P.u)), p.z * k];
  };
  const color = (i, j) => {
    const th = i / N * Math.PI * 2, P = prof[j];
    if (P.k === 'dome') { const s = raise(th, P.u).stripe; return white.map((v, c) => mix(v, pale[c], s)); }
    if (P.k === 'fil') return white;
    if (P.k === 'top') return P.s > 0.9 ? pale : white;
    if (P.k === 'lip') return pale;
    if (P.k === 'under') return P.s > 0.85 ? pale : inner;
    if (P.k === 'turn') return inner;
    return innerDark.map((v, c) => mix(v, inner[c], ss(0.4, 1, P.u)));
  };
  return grid(N, prof.length - 1, at, { wrap: true, color, pole0: true, pole1: true });
}

/* map flat part coordinates onto the dome around (th0,u0) */
function onDome(th0, u0, lift = 0) {
  const c = dome(th0, u0);
  const du = dome(th0, u0 + 0.01).distanceTo(c) / 0.01;
  const dt = dome(th0 + 0.01, u0).distanceTo(c) / 0.01;
  return (x, y, z) => {
    const { p, n } = domeFrame(th0 + x / dt, clamp(u0 - y / du, 0.02, 1));
    return p.addScaledVector(n, z + lift).toArray();
  };
}
function orient(obj, th, u, lift) {
  const { p, n } = domeFrame(th, u);
  obj.position.copy(p).addScaledVector(n, lift);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n);
}

function buildCameraModule() {
  const g = new T.Group();
  const CU = 0.815;
  mesh(pad(0.44, 0.215, 0.07, 0.09, 0.032, onDome(0, CU)), porcelain(C.pale, { roughness: 0.28 }), g);
  mesh(pad(0.36, 0.14, 0.018, 0.069, 0.01, onDome(0, CU, 0.066)), porcelain(C.ink, { roughness: 0.12 }), g);
  const place = (grp, x) => { const q = onDome(0, CU)(x, 0, 0.083); const { n } = domeFrame(x / A, CU); grp.position.set(...q); grp.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); g.add(grp); };
  const lens = new T.Group(); place(lens, -0.055);
  const ring = lathe([[0.04, 0], [0.074, 0, 0.008], [0.074, 0.038, 0.012], [0.052, 0.042, 0.006], [0.048, 0.022]], 72);
  ring.rotateX(Math.PI / 2); mesh(ring, metal('#d8dde8', { roughness: 0.22 }), lens);
  const glass = new T.SphereGeometry(0.075, 64, 24, 0, Math.PI * 2, 0, 0.7);
  glass.rotateX(Math.PI / 2); glass.translate(0, 0, -0.038);
  mesh(glass, new T.MeshPhysicalMaterial({ color: '#0a1234', roughness: 0.03, clearcoat: 1, metalness: 0.3, envMapIntensity: 1.6 }), lens);
  const s2 = new T.Group(); place(s2, 0.075);
  const r2 = lathe([[0.018, 0], [0.033, 0, 0.004], [0.033, 0.015, 0.006], [0.02, 0.018], [0.0, 0.016]], 48); r2.rotateX(Math.PI / 2);
  mesh(r2, porcelain('#2b3c74', { roughness: 0.1 }), s2);
  const led = new T.Group(); place(led, 0.14);
  mesh(new T.SphereGeometry(0.012, 24, 16), new T.MeshStandardMaterial({ color: '#8fb4ff', emissive: '#4f7cff', emissiveIntensity: 0.8 }), led);
  return g;
}

function buildSideModules() {
  const g = new T.Group();
  const right = new T.Group(), left = new T.Group(); g.add(right, left);
  const TH = Math.PI / 2, U = 0.835;
  mesh(pad(0.56, 0.19, 0.075, 0.085, 0.035, onDome(TH, U)), porcelain(C.pale), right);
  for (let k = 0; k < 4; k++) mesh(pad(0.022, 0.1, 0.008, 0.011, 0.006, onDome(TH + (0.05 + k * 0.04), U, 0.07), 48), satin(C.ink), right);
  const knob = new T.Group(); right.add(knob); orient(knob, TH - 0.11, U, 0.07);
  const kg = lathe([[0, 0], [0.058, 0, 0.01], [0.058, 0.035, 0.016], [0.035, 0.042, 0.004], [0, 0.04]], 64); kg.rotateX(Math.PI / 2);
  mesh(kg, porcelain(C.white), knob);
  mesh(pad(0.3, 0.13, 0.03, 0.06, 0.018, onDome(-TH, U)), porcelain(C.pale), left);
  mesh(pad(0.17, 0.035, 0.008, 0.017, 0.006, onDome(-TH, U, 0.028), 64), satin(C.ink), left);
  return { g, right, left };
}

function buildVisor() {
  const g = new T.Group();
  const TM = 1.2, NS = 160, NV = 48;
  const at = (s, v) => {
    const th = s * TM;
    const [nx, nz] = n2(th), rim = dome(th, 1);
    const L = 0.5 * Math.pow(1 - Math.pow(Math.abs(s), 4) * 0.82, 0.55) * (1 - 0.12 * s * s);
    const o = 0.035 + 0.13 * Math.pow(front(th), 0.3) * Math.sin(v * 2.2) * (1 - 0.3 * v) * 0.9;
    const y = baseY(th) - 0.1 - brimDrop(th) * 0.5 - v * L;
    return [rim.x + nx * o, y, rim.z + nz * o];
  };
  const geo = grid(NS, NV, (i, j) => at(i / NS * 2 - 1, j / NV));
  const glass = new T.MeshPhysicalMaterial({ color: '#8fb6ff', roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02,
    transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2.2 });
  const m = mesh(geo, glass, g); m.castShadow = false; m.renderOrder = 2;
  const edge = [];
  for (let j = 0; j <= NV; j++) edge.push(at(-1, j / NV));
  for (let i = 1; i <= NS; i++) edge.push(at(i / NS * 2 - 1, 1));
  for (let j = NV - 1; j >= 0; j--) edge.push(at(1, j / NV));
  const curve = new T.CatmullRomCurve3(edge.map((p) => new T.Vector3(...p)), false, 'centripetal');
  mesh(new T.TubeGeometry(curve, 400, 0.011, 12), porcelain(C.pale), g);
  const topc = new T.CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => new T.Vector3(...at(i / 40 - 1, 0))));
  mesh(sweep(topc, 0.02, 0.055, { seg: 200, ring: 32, up: new T.Vector3(0, 1, 0) }), porcelain(C.pale), g);
  for (const s of [-1, 1]) {
    const p = at(s, 0.02), [nx, nz] = n2(s * TM);
    const piv = new T.Group(); piv.position.set(p[0] + nx * 0.008, p[1] + 0.005, p[2] + nz * 0.008);
    piv.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(nx, 0, nz)); g.add(piv);
    const d = lathe([[0, 0], [0.066, 0, 0.012], [0.066, 0.038, 0.02], [0.03, 0.046, 0.005], [0.028, 0.036], [0, 0.036]], 64); d.rotateX(Math.PI / 2);
    mesh(d, porcelain(C.white), piv);
  }
  return g;
}

function buildBoard() {
  const g = new T.Group();
  const flat = (w, d, h, r, f, mat, x, y, z, parent = g) => {
    const geo = pad(w, d, h, r, f, undefined, 96); geo.rotateX(-Math.PI / 2);
    return mesh(geo, mat, parent, [x, y, z]);
  };
  const board = porcelain('#24408f', { roughness: 0.4, clearcoatRoughness: 0.2 });
  flat(1.12, 0.84, 0.045, 0.17, 0.014, board, 0, 0, 0);
  const trace = satin('#7f9fe6');
  for (let k = 0; k < 6; k++) {
    const x = -0.42 + k * 0.05;
    flat(0.012, 0.2 - k * 0.018, 0.006, 0.006, 0.003, trace, x, 0.042, 0.34 - k * 0.012 - (0.2 - k * 0.018) / 2);
    flat(0.012, 0.16 - k * 0.012, 0.006, 0.006, 0.003, trace, -x, 0.042, -0.34 + k * 0.012 + (0.16 - k * 0.012) / 2);
  }
  flat(0.4, 0.4, 0.045, 0.05, 0.012, metal('#aeb6c8', { roughness: 0.4 }), -0.05, 0.04, 0);
  for (let k = 0; k < 9; k++) flat(0.019, 0.34, 0.085, 0.009, 0.008, metal('#dbe0ea', { roughness: 0.28 }), -0.19 + k * 0.035, 0.07, 0);
  const chip = porcelain('#111a3c', { roughness: 0.35 });
  flat(0.17, 0.17, 0.045, 0.025, 0.01, chip, 0.34, 0.04, 0.12);
  flat(0.17, 0.11, 0.035, 0.02, 0.008, chip, 0.34, 0.04, -0.1);
  flat(0.09, 0.15, 0.035, 0.015, 0.008, chip, -0.4, 0.04, -0.05);
  for (let k = 0; k < 5; k++) flat(0.035, 0.06, 0.03, 0.01, 0.007, porcelain(C.white), 0.12 + k * 0.065, 0.04, 0.33);
  flat(0.3, 0.085, 0.085, 0.025, 0.016, porcelain(C.pale), -0.1, 0.03, -0.36);
  flat(0.085, 0.2, 0.08, 0.02, 0.016, metal(), 0.52, 0.03, -0.12);
  for (const [x, z] of [[-0.48, 0.33], [0.48, 0.33], [-0.48, -0.33], [0.48, -0.33]]) {
    const r = lathe([[0.014, 0], [0.036, 0, 0.004], [0.036, 0.012, 0.004], [0.014, 0.012], [0.012, 0.002]], 40);
    mesh(r, metal(), g, [x, 0.044, z]);
  }
  return g;
}

function buildHarness() {
  const g = new T.Group();
  const ell = (th, y, k = 1) => new T.Vector3(0.83 * k * Math.sin(th), y, 0.99 * k * Math.cos(th));
  const bandCurve = new T.CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => ell(i / 64 * Math.PI * 2, 0)), true);
  mesh(sweep(bandCurve, 0.13, 0.035, { seg: 320, ring: 32, up: new T.Vector3(0, 1, 0), closed: true, radius: 0.017 }), matte(C.white, { roughness: 0.45 }), g);
  const sweat = new T.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => ell(-1.15 + i / 29 * 2.3, 0, 0.955)));
  mesh(sweep(sweat, 0.15, 0.045, { seg: 200, ring: 40, up: new T.Vector3(0, 1, 0), radius: 0.022 }), matte(C.ink, { roughness: 0.75 }), g);
  const strapMat = satin(C.pale, { roughness: 0.55, clearcoat: 0.2 });
  for (const th of [0.62, -0.62]) {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const s = i / 40 * Math.PI, k = Math.cos(s), a = ell(th, 0, 0.99);
      pts.push(new T.Vector3(a.x * k, 0.02 + 0.62 * Math.pow(Math.sin(s), 0.7) + (th > 0 ? 0.012 : 0), a.z * k));
    }
    const c = new T.CatmullRomCurve3(pts);
    const side = new T.Vector3(Math.cos(th) * 0.99, 0, -Math.sin(th) * 0.83).normalize();
    mesh(sweep(c, 0.11, 0.022, { seg: 160, ring: 28, up: side, radius: 0.01 }), strapMat, g);
    for (const e of [0, 1]) {
      const p = ell(th + e * Math.PI, 0.02, 1.02);
      const m = mesh(pad(0.15, 0.12, 0.05, 0.04, 0.018), porcelain(C.pale), g);
      m.position.copy(p).multiplyScalar(0.985);
      m.lookAt(p.x * 2, p.y, p.z * 2);
    }
  }
  const top = lathe([[0, -0.02], [0.14, -0.02, 0.012], [0.14, 0.02, 0.016], [0, 0.028]], 64);
  mesh(top, porcelain(C.white), g, [0, 0.655, 0]);
  const knob = lathe([[0, 0], [0.13, 0, 0.02], [0.13, 0.07, 0.03], [0.07, 0.085, 0.008], [0.06, 0.07], [0, 0.07]], 80);
  knob.rotateX(-Math.PI / 2);
  const k = mesh(knob, porcelain(C.accent), g, [0, 0, -1.0]);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    const rib = new T.CapsuleGeometry(0.008, 0.032, 4, 10); rib.rotateX(Math.PI / 2);
    mesh(rib, porcelain(C.accent), k, [Math.cos(a) * 0.128, Math.sin(a) * 0.128, -0.034]);
  }
  return g;
}

export function buildHat() {
  const root = new T.Group();
  const body = new T.Group(); root.add(body);
  const shell = new T.Group(); body.add(shell);
  mesh(shellGeometry(), porcelain('#ffffff', { vertexColors: true, roughness: 0.3 }), shell);
  const sides = buildSideModules(); shell.add(sides.g);
  const camera = buildCameraModule(); body.add(camera);
  const visor = buildVisor(); body.add(visor);
  const board = buildBoard(); body.add(board);
  const harness = buildHarness(); body.add(harness);
  harness.scale.set(0.99, 0.97, 0.99);
  const shadow = new T.Group(); root.add(shadow);
  shadowBlob(3.4, 3.8, 0.16, shadow, 0, 0.05, 0);
  shadowBlob(2.3, 2.8, 0.14, shadow, 0, 0.0, 0.002);

  /* camera scales about its own centre */
  const camPivot = new T.Vector3(0, 0.32, 1.12);
  /* o = how far apart, d/c/a = which layer is forward (design, code, AI model) */
  function pose(o, d = 0, c = 0, a = 0) {
    const back = Math.max(c, a);
    shell.position.set(0, 0.92 * o + 0.2 * c + 0.34 * a, 0.22 * d - 0.3 * c - 0.3 * a);
    const k = 1 + 0.4 * a;
    camera.scale.setScalar(k);
    camera.position.copy(camPivot).multiplyScalar(1 - k).add(new T.Vector3(
      mix(0, -0.85, a), mix(shell.position.y, 0.55, a), mix(0.45 * o + shell.position.z, 0.55, a)));
    visor.position.set(0, mix(0.42 * o + 0.06 * d, shell.position.y, back), mix(1.05 * o + 0.25 * d, shell.position.z, back));
    board.position.set(0.3 * a, mix(0.45, 0.22, o) + 0.12 * a, 0.95 * a);
    board.rotation.x = 0.6 * a; board.scale.setScalar((0.95 + 0.17 * o) * (1 + 0.14 * a));
    harness.position.set(0, -0.72 * o - 0.15 * a - 0.12 * c, 1.3 * c);
    harness.rotation.x = 0.34 * c;
    harness.scale.set(0.99, 0.97, 0.99).multiplyScalar(1 + 0.24 * c);
    sides.right.position.x = 0.05 * o; sides.left.position.x = -0.05 * o;
    shadow.position.y = -0.56 - 0.62 * o - 0.15 * a;
  }
  pose(0);
  return {
    root, pose, shadow,
    /* yaw, pitch for: closed, design, code, AI model, result */
    views: [[-0.68, 0.24], [-0.6, 0.22], [-0.5, 0.34], [-0.36, 0.32], [-0.68, 0.24]],
    anchors: [null, [visor, new T.Vector3(-0.85, -0.35, 0.8)], [harness, new T.Vector3(-0.8, 0.02, 0.35)], [camera, new T.Vector3(-0.19, 0.3, 1.13)]],
    lift: 0.66,
  };
}
