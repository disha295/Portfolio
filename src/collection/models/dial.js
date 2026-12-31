import * as T from 'three';
import { C, porcelain, satin, metal, mesh, pad, sweep, lathe, shadowBlob } from '../common.js';
import { group, glass } from './parts.js';

const CY = 1.56, R = 1.17;

/* lathe turned to face the viewer: profile y becomes depth */
const disc = (pts, seg = 160) => { const g = lathe(pts, seg); g.rotateX(Math.PI / 2); return g; };

export function buildDial() {
  const root = new T.Group();

  /* porcelain back plate with minute marks */
  const plate = group(root, 0, CY, -0.06);
  mesh(disc([[0, -0.05], [R - 0.08, -0.05, 0.02], [R - 0.08, 0.03, 0.03], [R - 0.16, 0.045, 0.02], [0, 0.045]]), porcelain(C.white), plate);
  const tick = new T.CapsuleGeometry(0.008, 0.045, 4, 10);
  const ink = satin(C.ink), soft = satin('#9db8ec');
  for (let i = 0; i < 48; i++) {
    const t = i / 48 * Math.PI * 2, major = i % 4 === 0;
    const m = mesh(tick, major ? ink : soft, plate, [Math.sin(t) * (R - 0.23), Math.cos(t) * (R - 0.23), 0.052]);
    m.rotation.z = -t;
    m.scale.y = major ? 1.35 : 0.8;
  }

  /* stand and ring */
  const frame = group(root);
  const ring = group(frame, 0, CY, 0);
  mesh(disc([[R - 0.09, -0.1], [R, -0.1, 0.03], [R + 0.025, 0.0, 0.05], [R, 0.11, 0.03], [R - 0.07, 0.12, 0.02], [R - 0.085, 0.07, 0.01], [R - 0.09, -0.1]]), porcelain('#86a7e8', { roughness: 0.22 }), ring);
  const crown = disc([[0, 0], [0.08, 0, 0.015], [0.08, 0.1, 0.02], [0, 0.11]], 48);
  const btn = mesh(crown, metal(), ring, [Math.sin(0.62) * (R + 0.02), Math.cos(0.62) * (R + 0.02), 0]);
  btn.rotation.set(-Math.PI / 2, -0.62, 0, 'ZYX');
  const stand = group(frame);
  const foot = lathe([[0, 0], [0.62, 0, 0.025], [0.62, 0.06, 0.035], [0.5, 0.1, 0.02], [0, 0.11]], 96);
  foot.scale(1, 1, 0.62);
  mesh(foot, porcelain(C.white), stand);
  mesh(lathe([[0, 0.08], [0.11, 0.09, 0.03], [0.065, 0.2, 0.02], [0.065, CY - R - 0.02], [0, CY - R - 0.02]], 48), metal('#d5dae8', { roughness: 0.24 }), stand, [0, 0, -0.01]);

  /* the heartbeat, with one beat picked out */
  const ribbon = group(root, 0, CY, 0.11);
  const pts = [[-1.2, 0.5], [-0.98, 0.5], [-0.78, 0.5], [-0.6, 0.66], [-0.45, 0.5], [-0.3, 0.46], [-0.19, 0.29], [-0.09, 0.47],
    [0.04, 1.3], [0.08, 1.4], [0.12, 1.3], [0.27, 0.085], [0.42, 0.5], [0.55, 0.52], [0.73, 0.77], [0.91, 0.52], [1.07, 0.5], [1.2, 0.5]]
    .map(([x, y]) => new T.Vector3(x * 0.76, (y - 0.62) * 0.92, 0));
  const full = new T.CatmullRomCurve3(pts, false, 'centripetal');
  const dense = full.getSpacedPoints(600);
  const i0 = dense.findIndex((p) => p.x > -0.11), i1 = dense.findIndex((p) => p.x > 0.29);
  const beat = porcelain('#3f6ad8', { roughness: 0.24, emissive: '#2c53c4', emissiveIntensity: 0 });
  const calm = porcelain('#3f6ad8', { roughness: 0.26 });
  const part = (a, b, mat) => {
    const curve = new T.CatmullRomCurve3(dense.slice(a, b + 1).filter((_, i, l) => i % 3 === 0 || i === l.length - 1), false, 'centripetal');
    return mesh(sweep(curve, 0.17, 0.062, { seg: (b - a), ring: 40, radius: 0.03 }), mat, ribbon);
  };
  part(0, i0, calm);
  part(i0, i1, beat);
  part(i1, dense.length - 1, calm);

  /* the weekly note the model writes */
  const note = group(ribbon, -0.66, 0.5, 0.18);
  mesh(pad(0.7, 0.44, 0.05, 0.07, 0.022), porcelain(C.white), note);
  mesh(new T.SphereGeometry(0.035, 24, 16), porcelain(C.accent), note, [-0.25, 0.11, 0.055]);
  mesh(pad(0.34, 0.042, 0.01, 0.02, 0.004), ink, note, [0.03, 0.11, 0.05]);
  [0.52, 0.46, 0.34].forEach((len, i) => mesh(pad(len, 0.034, 0.009, 0.016, 0.004), soft, note, [-0.285 + len / 2, 0.01 - i * 0.075, 0.05]));

  /* glass face with the dashboard on it */
  const face = group(root, 0, CY, 0.2);
  const cap = new T.SphereGeometry(2.9, 128, 24, 0, Math.PI * 2, 0, Math.asin((R - 0.07) / 2.9));
  cap.rotateX(Math.PI / 2);
  cap.translate(0, 0, -Math.sqrt(2.9 * 2.9 - (R - 0.07) ** 2) - 0.1);
  const pane = mesh(cap, glass('#9dbcff', 0.06, 0.8), face);
  pane.castShadow = pane.receiveShadow = false;
  pane.renderOrder = 3;
  mesh(new T.TorusGeometry(R - 0.07, 0.022, 16, 160), porcelain(C.pale), face, [0, 0, -0.1]);
  const accent = porcelain(C.accent), pale = porcelain(C.pale);
  [0.1, 0.17, 0.13, 0.22, 0.15, 0.27, 0.19].forEach((h, i) =>
    mesh(pad(0.07, h, 0.035, 0.03, 0.014), i === 5 ? accent : pale, face, [(i - 3) * 0.105, -0.84 + h / 2, 0.12]));
  for (const [x, turn, amt] of [[-0.44, 0, 0.72], [0.44, 0, 0.5]]) {
    const g = group(face, x, 0.62, 0.11);
    mesh(new T.TorusGeometry(0.15, 0.022, 14, 64, Math.PI * 2), pale, g);
    const arc = mesh(new T.TorusGeometry(0.15, 0.036, 14, 64, Math.PI * 2 * amt), accent, g, [0, 0, 0.012]);
    arc.rotation.z = Math.PI / 2 - Math.PI * 2 * amt + turn;
    mesh(pad(0.11, 0.032, 0.012, 0.015, 0.004), ink, g);
  }
  mesh(pad(0.4, 0.05, 0.014, 0.024, 0.006), ink, face, [0, 0.9, 0.09]);

  const shadow = group(root);
  shadowBlob(2.2, 1.2, 0.24, shadow, 0, 0, 0.002);

  function pose(o, d = 0, c = 0, a = 0) {
    face.position.set(0, CY + 0.1 * d, 0.2 + 1.55 * o + 0.3 * d - 0.85 * c - 1.0 * a);
    frame.position.set(0, 0, 0.16 * o + 1.55 * c - 0.2 * a);
    plate.position.set(0, CY, -0.06 - 0.85 * o);
    ribbon.position.set(0, CY + 1.2 * a, 0.11 + 0.72 * o + 0.5 * a);
    ribbon.scale.setScalar(1 + 0.14 * a);
    beat.emissiveIntensity = 0.3 * a;
    beat.color.set('#3f6ad8').lerp(new T.Color('#2346c0'), a);
    calm.color.set('#3f6ad8').lerp(new T.Color('#dbe4f8'), a);
    note.scale.setScalar(Math.max(0.001, a));
    note.visible = a > 0.02;
  }
  pose(0);
  return {
    root, pose, shadow,
    views: [[-0.3, 0.12], [-0.78, 0.16], [-0.74, 0.18], [-0.56, 0.18], [-0.3, 0.12]],
    anchors: [null, [face, new T.Vector3(-0.75, 0.75, 0.05)], [ring, new T.Vector3(-R, -0.15, 0.1)], [note, new T.Vector3(-0.35, 0, 0.06)]],
    lift: 0,
  };
}
