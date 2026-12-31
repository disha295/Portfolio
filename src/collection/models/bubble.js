import * as T from 'three';
import { C, porcelain, matte, satin, mesh, pad, lathe, shadowBlob } from '../common.js';
import { extrude, group, glass } from './parts.js';

function outline() {
  const s = new T.Shape(), w = 0.86, h = 0.62, r = 0.42;
  s.moveTo(-w + r, h); s.lineTo(w - r, h);
  s.absarc(w - r, h - r, r, Math.PI / 2, 0, true);
  s.lineTo(w, -h + r);
  s.absarc(w - r, -h + r, r, 0, -Math.PI / 2, true);
  s.lineTo(-0.14, -h);
  s.bezierCurveTo(-0.26, -h - 0.16, -0.44, -h - 0.31, -0.62, -h - 0.35);
  s.bezierCurveTo(-0.76, -h - 0.38, -0.78, -h - 0.3, -0.71, -h - 0.22);
  s.bezierCurveTo(-0.64, -h - 0.14, -0.6, -h - 0.06, -0.6, -h + 0.01);
  s.bezierCurveTo(-0.86, -h + 0.04, -w, -h + 0.18, -w, -h + r);
  s.lineTo(-w, h - r);
  s.absarc(-w + r, h - r, r, Math.PI, Math.PI / 2, true);
  return s;
}

export function buildBubble() {
  const root = new T.Group();
  const body = group(root, 0, 1.08, 0);
  const shape = outline();
  const pts = shape.getSpacedPoints(360).slice(0, -1).map((p) => new T.Vector3(p.x, p.y, 0));
  const loop = new T.CatmullRomCurve3(pts, true, 'centripetal');
  const tube = (r) => new T.TubeGeometry(loop, 480, r, 20, true);

  /* back shell: a porcelain tray with a raised lip */
  const back = group(body, 0, 0, -0.17);
  mesh(extrude(shape, 0.05, 0.035, { bs: 8, cs: 64 }), porcelain('#6d92df', { roughness: 0.3 }), back);
  mesh(tube(0.042), porcelain(C.white), back, [0, 0, 0.055]);

  /* core: the retrieved strips, three of them lit */
  const core = group(body, 0, 0.02, -0.07);
  mesh(pad(1.1, 0.82, 0.06, 0.15, 0.025), porcelain(C.white), core);
  const dim = satin('#c3d0ec');
  const lit = new T.MeshPhysicalMaterial({ color: '#3a63d6', emissive: '#3a63d6', emissiveIntensity: 0.15, roughness: 0.25, clearcoat: 1 });
  const strips = [0.29, 0.145, 0.0, -0.145, -0.29].map((y, i) => {
    const hit = i === 0 || i === 2 || i === 3;
    const s = group(core, 0, y, 0.06);
    mesh(pad(0.82, 0.09, 0.03, 0.043, 0.014), hit ? lit : dim, s, [0.04, 0, 0]);
    mesh(new T.SphereGeometry(0.03, 24, 16), hit ? porcelain(C.accent) : dim, s, [-0.45, 0, 0.012]);
    return { s, hit };
  });

  /* pages from the university site and PDFs */
  const leaves = group(body, 0, 0.02, 0.03);
  const paper = matte('#fdfdff', { roughness: 0.55 }), line = satin('#3a63d6'), soft = satin('#93b1ea');
  const sheet = pad(0.6, 0.78, 0.022, 0.05, 0.008);
  const pages = [0, 1, 2].map(() => {
    const p = group(leaves);
    mesh(sheet, paper, p);
    mesh(pad(0.26, 0.055, 0.012, 0.027, 0.005), line, p, [-0.11, 0.27, 0.02]);
    [0.44, 0.44, 0.34, 0.44, 0.27].forEach((len, i) => mesh(pad(len, 0.034, 0.009, 0.017, 0.004), soft, p, [-0.22 + len / 2, 0.14 - i * 0.094, 0.02]));
    return p;
  });

  /* glass front with its frame, and the one question box */
  const front = group(body, 0, 0, 0.13);
  const dome = extrude(shape, 0.02, 0.11, { bt: 0.12, bs: 20, cs: 64 });
  const pane = mesh(dome, glass('#8fb2ff', 0.07, 0.55), front);
  pane.castShadow = pane.receiveShadow = false;
  pane.renderOrder = 3;
  mesh(tube(0.034), porcelain(C.pale), front, [0, 0, -0.01]);
  const ask = group(front, 0.04, -0.4, 0.17);
  mesh(pad(1.12, 0.21, 0.055, 0.105, 0.026), porcelain(C.white), ask);
  mesh(pad(0.022, 0.1, 0.008, 0.01, 0.004), satin(C.ink), ask, [-0.42, 0, 0.055]);
  mesh(pad(0.44, 0.036, 0.008, 0.017, 0.004), soft, ask, [-0.15, 0, 0.055]);
  const send = lathe([[0, 0], [0.072, 0, 0.01], [0.072, 0.028, 0.014], [0, 0.034]], 48);
  send.rotateX(Math.PI / 2);
  mesh(send, porcelain(C.accent), ask, [0.43, 0, 0.055]);
  const arrow = new T.Shape();
  arrow.moveTo(-0.022, -0.026); arrow.lineTo(0.036, 0); arrow.lineTo(-0.022, 0.026); arrow.lineTo(-0.01, 0); arrow.closePath();
  mesh(extrude(arrow, 0.008, 0.003, { bs: 2 }), porcelain(C.white), ask, [0.43, 0, 0.097]);

  const shadow = group(root);
  shadowBlob(2.2, 1.1, 0.2, shadow, 0, 0, 0.002);

  function pose(o, d = 0, c = 0, a = 0) {
    front.position.set(0, 0.04 * d, 0.13 + 1.25 * o + 0.25 * d + 0.3 * a);
    leaves.position.set(0, 0.02 + 1.12 * c, 0.03 + 0.5 * o + 0.35 * c);
    leaves.scale.setScalar(1 + 0.1 * c);
    pages.forEach((p, n) => {
      const k = n - 1;
      p.position.set(-k * (0.2 + 0.24 * c), Math.abs(k) * -0.01, (n - 1) * (0.045 + 0.09 * c));
      p.rotation.z = k * (0.13 + 0.09 * c);
    });
    core.position.set(0, 0.02 + 1.2 * a, -0.07 - 0.3 * o + 0.95 * a);
    strips.forEach(({ s, hit }) => (s.position.z = 0.06 + (hit ? 0.09 * a : 0)));
    lit.emissiveIntensity = 0.15 + 0.5 * a;
    back.position.set(0, 0, -0.17 - 0.95 * o);
  }
  pose(0);
  return {
    root, pose, shadow,
    views: [[-0.34, 0.14], [-0.82, 0.2], [-0.76, 0.2], [-0.62, 0.2], [-0.34, 0.14]],
    anchors: [null, [ask, new T.Vector3(-0.5, 0.0, 0.07)], [leaves, new T.Vector3(-0.66, 0.2, 0.0)], [core, new T.Vector3(-0.5, 0.29, 0.1)]],
    lift: 0,
  };
}
