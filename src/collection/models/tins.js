import * as T from 'three';
import { C, mix, porcelain, matte, satin, metal, mesh, pad, lathe, shadowBlob } from '../common.js';
import { group } from './parts.js';

const around = (R) => (px, py, pz) => [Math.sin(px / R) * (R + pz), py, Math.cos(px / R) * (R + pz)];

export function buildTins() {
  const root = new T.Group();
  const paper = matte('#f7f8fb'), ink = satin(C.ink), pale = satin(C.pale);
  const silver = () => metal('#f2f4fa', { roughness: 0.2, metalness: 0.75 });
  const glaze = (c) => porcelain(c, { roughness: 0.24 });
  const halo = porcelain(C.accent, { emissive: '#2c53c4', emissiveIntensity: 0.25 });

  const tin = (R, H, body, band, lid, knobMat) => {
    const t = group(root), lh = 0.17, top = H - lh;
    mesh(lathe([[0, 0.012], [R - 0.03, 0], [R + 0.008, 0, 0.012], [R + 0.008, 0.034, 0.012], [R - 0.006, 0.048, 0.006],
      [R - 0.006, top - 0.012, 0.01], [R - 0.035, top - 0.008, 0.004], [R - 0.035, top + 0.045, 0.006], [R - 0.06, top + 0.045, 0.006],
      [R - 0.06, top + 0.012], [0, top + 0.012]], 128), body, t);
    /* what is under the lid: a sealed inner cap with a pull */
    mesh(lathe([[0, top + 0.012], [R - 0.075, top + 0.012], [R - 0.08, top + 0.03, 0.012], [0.09, top + 0.038], [0.07, top + 0.062, 0.012], [0, top + 0.066]], 96), knobMat, t);
    const cover = group(t);
    mesh(lathe([[R - 0.033, top + 0.05], [R - 0.033, top, 0.003], [R + 0.012, top, 0.014], [R + 0.012, H - 0.012, 0.03], [R - 0.045, H, 0.012],
      [R - 0.07, H - 0.018, 0.008], [R * 0.3, H - 0.018], [0, H - 0.018]], 128), lid, cover);
    const y0 = top * 0.2, y1 = top * 0.8;
    const label = group(t);
    mesh(lathe([[R - 0.004, y0], [R + 0.012, y0, 0.006], [R + 0.012, y1, 0.006], [R - 0.004, y1], [R - 0.004, y0]], 128), band, label);
    const out = around(R + 0.012);
    mesh(pad(R * 0.82, 0.048, 0.012, 0.022, 0.006, out), ink, label, [0, y0 + (y1 - y0) * 0.66, 0]);
    mesh(pad(R * 0.6, 0.028, 0.01, 0.014, 0.005, out), pale, label, [0, y0 + (y1 - y0) * 0.45, 0]);
    mesh(pad(R * 0.7, 0.028, 0.01, 0.014, 0.005, out), pale, label, [0, y0 + (y1 - y0) * 0.3, 0]);
    const shadow = group(t);
    shadowBlob(R * 3.3, R * 3.3, 0.24, shadow, 0, 0, 0.002);
    const ring = mesh(new T.TorusGeometry(R + 0.13, 0.022, 16, 128), halo, t, [0, 0.026, 0]);
    ring.rotation.x = Math.PI / 2;
    return { t, cover, label, ring, shadow };
  };

  const tins = [
    tin(0.33, 1.34, glaze('#22386f'), paper, silver(), porcelain(C.pale)),
    tin(0.37, 0.98, glaze('#f1f2f6'), matte('#bdd0f2'), glaze('#8db0ea'), porcelain(C.accent)),
    tin(0.34, 0.66, glaze('#8db0ea'), paper, silver(), porcelain(C.white)),
  ];
  /* x, z, turn: as a still life, then as a ranked answer, best match first */
  const still = [[-0.3, -0.22, 0.15], [0.44, 0.02, -0.2], [-0.16, 0.5, 0.1]];
  const ranked = [[0.0, -0.05, -0.05], [-0.86, 0.05, 0.1], [0.82, 0.02, -0.14]];
  const picked = [[-0.78, -0.55, 0.2], [0.06, 0.85, -0.05], [0.86, -0.45, -0.15]];

  function pose(o, d = 0, c = 0, a = 0, r = 0) {
    tins.forEach(({ t, cover, label, ring }, i) => {
      const spread = 1 + 0.55 * o * (1 - a);
      const x = mix(mix(still[i][0] * spread, ranked[i][0], r), picked[i][0], a);
      const z = mix(mix(still[i][1] * spread, ranked[i][1], r), picked[i][1], a);
      t.position.set(x, 0, z);
      t.rotation.y = mix(mix(still[i][2], ranked[i][2], r), picked[i][2], a);
      label.position.set(0, 0.06 * d, 0.5 * d);
      cover.position.set(0, 0.16 * o + 0.62 * c, -0.05 * c);
      cover.rotation.x = -0.28 * c;
      ring.visible = i === 1 && a > 0.02;
      ring.scale.setScalar(Math.max(0.001, a));
    });
  }
  pose(0);
  return {
    root, pose, shadow: null,
    views: [[-0.2, 0.3], [-0.55, 0.3], [-0.4, 0.34], [-0.2, 0.4], [-0.06, 0.26]],
    anchors: [null, [tins[0].label, new T.Vector3(-0.22, 0.75, 0.26)], [tins[0].cover, new T.Vector3(-0.3, 1.26, 0.1)], [tins[1].t, new T.Vector3(-0.3, 0.6, 0.24)]],
    lift: 0,
  };
}
