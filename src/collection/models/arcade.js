import * as T from 'three';
import { C, porcelain, matte, satin, metal, mesh, pad, lathe, shadowBlob } from '../common.js';
import { extrude, flat, group } from './parts.js';

const W = 0.44, A = 0.56; // panel width and fold angle

/* folded paper wall with arches, and a moulding along its top */
function wall(n, h, hw, hh, paper, cap) {
  const row = new T.Group();
  const s = new T.Shape(), x = W / 2, r = hw / 2, b = 0.004;
  s.moveTo(-x + b, 0); s.lineTo(-r, 0); s.lineTo(-r, hh - r);
  s.absarc(0, hh - r, r, Math.PI, 0, true);
  s.lineTo(r, 0); s.lineTo(x - b, 0); s.lineTo(x - b, h); s.lineTo(-x + b, h); s.closePath();
  const geo = extrude(s, 0.03, 0.009, { bs: 3 });
  const trim = new T.TorusGeometry(r + 0.018, 0.011, 12, 48, Math.PI);
  const top = pad(W + 0.012, 0.05, 0.075, 0.018, 0.012);
  top.translate(0, 0, -0.0375);
  const dx = W * Math.cos(A);
  for (let i = 0; i < n; i++) {
    const p = group(row, (i - (n - 1) / 2) * dx, 0, 0);
    p.rotation.y = i % 2 ? A : -A;
    mesh(geo, paper, p);
    mesh(trim, cap, p, [0, hh - r, 0.022]);
    mesh(top, cap, p, [0, h + 0.012, 0]);
  }
  return row;
}

export function buildArcade() {
  const root = new T.Group();
  const base = group(root);
  mesh(flat(2.34, 1.16, 0.07, 0.1, 0.022), porcelain('#bfd1f2'), base);
  mesh(flat(2.14, 0.98, 0.06, 0.08, 0.02), porcelain('#f1f2f6'), base, [0, 0.07, 0]);
  const Y = 0.13;

  const facade = group(root, 0, Y, 0.34);
  facade.add(wall(5, 1.18, 0.27, 0.9, matte('#f4f5f8', { roughness: 0.75, sheen: 0.15 }), porcelain(C.pale)));

  const back = group(root, 0, Y, -0.38);
  back.add(wall(3, 1.56, 0.27, 1.24, matte('#86a8e6', { roughness: 0.75, sheen: 0.15 }), porcelain(C.white)));

  /* inner frame: two rows of turned columns under a beam */
  const frame = group(root, 0, Y, 0);
  const column = lathe([[0, 0], [0.085, 0, 0.008], [0.085, 0.04, 0.01], [0.055, 0.06, 0.012], [0.05, 0.1], [0.042, 0.94],
    [0.062, 0.97, 0.01], [0.085, 0.995, 0.008], [0.085, 1.035, 0.008], [0, 1.035]], 48);
  const stone = porcelain(C.white), bar = porcelain(C.pale);
  for (const z of [-0.2, 0.14]) {
    for (let i = 0; i < 4; i++) mesh(column, stone, frame, [(i - 1.5) * 0.52, 0, z]);
    mesh(flat(1.78, 0.13, 0.08, 0.025, 0.018), bar, frame, [0, 1.033, z]);
  }
  for (const x of [-0.78, 0.78]) mesh(flat(0.13, 0.46, 0.078, 0.025, 0.018), bar, frame, [x, 1.034, -0.03]);

  /* a stack of record sheets; the top one has its fields pulled out */
  const stack = group(root, 0, Y, -0.03);
  const sheet = flat(0.8, 0.44, 0.022, 0.04, 0.007);
  const white = matte('#fbfcff', { roughness: 0.55 }), tint = satin('#9cb8ee');
  const sheets = [];
  for (let i = 0; i < 13; i++) {
    const s = group(stack, Math.sin(i * 2.3) * 0.018, i * 0.033, Math.cos(i * 1.7) * 0.012);
    s.rotation.y = Math.sin(i * 3.1) * 0.035;
    mesh(sheet, i % 4 === 2 ? tint : white, s);
    sheets.push(s);
  }
  const top = group(stack, 0, 13 * 0.033, 0);
  mesh(sheet, white, top);
  const ink = satin(C.ink), mark = porcelain(C.accent), soft = satin('#a9c2ee');
  mesh(flat(0.2, 0.038, 0.01, 0.018, 0.005), mark, top, [-0.23, 0.022, -0.15]);
  [0.3, 0.38, 0.24, 0.34].forEach((len, i) => {
    mesh(flat(0.13, 0.026, 0.008, 0.012, 0.004), ink, top, [-0.265, 0.022, -0.07 + i * 0.07]);
    mesh(flat(len, 0.034, 0.008, 0.016, 0.004), soft, top, [-0.14 + len / 2, 0.022, -0.07 + i * 0.07]);
  });
  const stud = lathe([[0, 0], [0.022, 0, 0.004], [0.022, 0.016, 0.006], [0, 0.018]], 32);
  mesh(stud, metal(), top, [0.32, 0.022, -0.15]);

  const shadow = group(root);
  shadowBlob(2.9, 1.9, 0.2, shadow, 0, 0, 0.002);

  function pose(o, d = 0, c = 0, a = 0) {
    facade.position.set(0, Y + 0.16 * d * o - 0.02 * (c + a), 0.34 + 1.05 * o + 0.2 * d + 0.1 * c + 0.2 * a);
    frame.position.set(0, Y + 0.95 * c, 0.12 * o + 0.15 * c);
    stack.position.set(0, Y + 0.02 * o + 1.45 * a, -0.03 - 0.18 * o + 0.6 * a);
    stack.rotation.x = 0.55 * a;
    sheets.forEach((s, i) => (s.position.y = i * (0.033 + 0.016 * a)));
    top.position.y = 13 * (0.033 + 0.016 * a) + 0.12 * a;
    stack.scale.setScalar(1 + 0.18 * a);
    back.position.set(0, Y, -0.38 - 0.85 * o);
  }
  pose(0);
  return {
    root, pose, shadow,
    views: [[-0.34, 0.26], [-0.78, 0.25], [-0.72, 0.27], [-0.66, 0.3], [-0.34, 0.26]],
    anchors: [null, [facade, new T.Vector3(-0.8, 1.2, 0.1)], [frame, new T.Vector3(-0.8, 1.11, 0.16)], [top, new T.Vector3(-0.34, 0.03, 0.1)]],
    lift: 0,
  };
}
