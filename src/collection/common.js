import * as T from 'three';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

export const C = {
  white: '#eef0f4', pale: '#8db0ea', paler: '#cddcf3', accent: '#3a63d6',
  ink: '#1c2a58', silver: '#c7ccd8', inner: '#8e99b2',
};

export const porcelain = (color = C.white, o = {}) => new T.MeshPhysicalMaterial({
  color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.07, ior: 1.5, ...o });
export const matte = (color = C.white, o = {}) => new T.MeshPhysicalMaterial({
  color, roughness: 0.62, sheen: 0.3, sheenRoughness: 0.8, sheenColor: new T.Color('#ffffff'), ...o });
export const satin = (color = C.pale, o = {}) => new T.MeshPhysicalMaterial({
  color, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2, ...o });
export const metal = (color = C.silver, o = {}) => new T.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.32, ...o });

export function mesh(geo, mat, parent, pos) {
  const m = new T.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  if (pos) m.position.set(...pos);
  parent?.add(m);
  return m;
}

/* grid surface: fn(i,j) -> [x,y,z]; wrap closes columns; poles merge end rows */
export function grid(cols, rows, fn, { wrap = false, color = null, flip = false, pole0 = false, pole1 = false } = {}) {
  const nc = wrap ? cols : cols + 1;
  const pos = [], col = [], idx = [], map = [];
  for (let j = 0; j <= rows; j++) {
    const row = [];
    for (let i = 0; i < nc; i++) {
      if (((pole0 && j === 0) || (pole1 && j === rows)) && i > 0) { row.push(row[0]); continue; }
      row.push(pos.length / 3);
      pos.push(...fn(i, j));
      if (color) col.push(...color(i, j));
    }
    map.push(row);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const i2 = wrap ? (i + 1) % cols : i + 1;
    const a = map[j][i], b = map[j][i2], c = map[j + 1][i2], d = map[j + 1][i];
    const tri = (p, q, r) => { if (p !== q && q !== r && p !== r) flip ? idx.push(p, r, q) : idx.push(p, q, r); };
    tri(a, d, b); tri(b, d, c);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  if (color) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* point on a rounded rectangle outline, t in [0,1) */
export function rrect(w, h, r, t) {
  r = Math.min(r, w / 2, h / 2);
  const sx = w - 2 * r, sy = h - 2 * r, q = Math.PI * r / 2;
  let d = ((t % 1) + 1) % 1 * (2 * sx + 2 * sy + 4 * q);
  const arc = (cx, cy, a0, len) => [cx + r * Math.cos(a0 + len / r), cy + r * Math.sin(a0 + len / r)];
  const segs = [
    [sy / 2, (d) => [w / 2, d]], [q, (d) => arc(sx / 2, sy / 2, 0, d)],
    [sx, (d) => [sx / 2 - d, h / 2]], [q, (d) => arc(-sx / 2, sy / 2, Math.PI / 2, d)],
    [sy, (d) => [-w / 2, sy / 2 - d]], [q, (d) => arc(-sx / 2, -sy / 2, Math.PI, d)],
    [sx, (d) => [-sx / 2 + d, -h / 2]], [q, (d) => arc(sx / 2, -sy / 2, Math.PI * 1.5, d)],
    [sy / 2, (d) => [w / 2, -sy / 2 + d]],
  ];
  for (const [len, f] of segs) { if (d <= len) return f(d); d -= len; }
  return [w / 2, 0];
}

/* soft bevelled slab facing +z, back at z=0; optional warp(x,y,z) */
export function pad(w, h, depth, radius, fillet, warp = (x, y, z) => [x, y, z], n = 128) {
  const f = Math.min(fillet, depth, w / 2, h / 2);
  const rings = [];
  for (let k = 0; k <= 10; k++) rings.push({ s: k / 10, in: f, z: depth });
  for (let k = 1; k <= 8; k++) { const a = k / 8 * Math.PI / 2; rings.push({ s: 1, in: f * (1 - Math.sin(a)), z: depth - f * (1 - Math.cos(a)) }); }
  for (let k = 1; k <= 3; k++) rings.push({ s: 1, in: 0, z: (depth - f) * (1 - k / 3) });
  return grid(n, rings.length - 1, (i, j) => {
    const R = rings[j];
    const [x, y] = rrect(w - 2 * R.in, h - 2 * R.in, Math.max(radius - R.in, 0.002), i / n);
    return warp(x * R.s, y * R.s, R.z);
  }, { wrap: true, pole0: true });
}

/* sweep a rounded-rect section (w along `up`, h across) along a curve */
export function sweep(curve, w, h, { seg = 200, ring = 40, up = new T.Vector3(0, 0, 1), closed = false, radius = null } = {}) {
  const r = radius ?? Math.min(w, h) / 2;
  const P = [], N = [], B = [], Tn = [];
  for (let j = 0; j <= seg; j++) {
    const t = j / seg;
    const p = curve.getPointAt(t), tan = curve.getTangentAt(t).normalize();
    const u = typeof up === 'function' ? up(t, tan, p) : up.clone();
    u.addScaledVector(tan, -u.dot(tan)).normalize();
    P.push(p); B.push(u); Tn.push(tan); N.push(new T.Vector3().crossVectors(tan, u).normalize());
  }
  const capN = closed ? 0 : 6;
  const rows = seg + capN * 2;
  const e = Math.min(w, h) * 0.42;
  return grid(ring, rows, (i, j) => {
    let k = j - capN, s = 1, off = 0;
    if (k < 0) { const a = (-k / capN) * Math.PI / 2; s = Math.cos(a); off = -Math.sin(a); k = 0; }
    else if (k > seg) { const a = ((k - seg) / capN) * Math.PI / 2; s = Math.cos(a); off = Math.sin(a); k = seg; }
    let [x, y] = rrect(w, h, r, i / ring);
    x = Math.sign(x) * Math.max(Math.abs(x) - e * (1 - s), 0);
    y = Math.sign(y) * Math.max(Math.abs(y) - e * (1 - s), 0);
    if (!closed && (j === 0 || j === rows)) { x = 0; y = 0; }
    const p = P[k].clone().addScaledVector(B[k], x).addScaledVector(N[k], y).addScaledVector(Tn[k], off * e);
    return [p.x, p.y, p.z];
  }, { wrap: true, pole0: !closed, pole1: !closed, flip: true });
}

/* lathe with rounded corners: pts [[r,y,fillet?]] bottom-centre to top-centre */
export function lathe(pts, seg = 96) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const [r, y, f = 0] = pts[i];
    if (!f || i === 0 || i === pts.length - 1) { out.push(new T.Vector2(r, y)); continue; }
    const p = new T.Vector2(r, y), a = new T.Vector2(pts[i - 1][0], pts[i - 1][1]), b = new T.Vector2(pts[i + 1][0], pts[i + 1][1]);
    const d1 = Math.min(f, a.distanceTo(p) * 0.48), d2 = Math.min(f, b.distanceTo(p) * 0.48);
    const s = p.clone().add(a.sub(p).normalize().multiplyScalar(d1));
    const e = p.clone().add(b.sub(p).normalize().multiplyScalar(d2));
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t;
      out.push(new T.Vector2(u * u * s.x + 2 * u * t * p.x + t * t * e.x, u * u * s.y + 2 * u * t * p.y + t * t * e.y)); }
  }
  return new T.LatheGeometry(out, seg);
}

let blobTex;
export function shadowBlob(w, d, opacity, parent, x = 0, z = 0, y = 0) {
  if (!blobTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let k = 0; k <= 10; k++) { const t = k / 10; gr.addColorStop(t, `rgba(255,255,255,${Math.pow(1 - t, 1.9)})`); }
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    blobTex = new T.CanvasTexture(c);
  }
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({
    map: blobTex, color: '#1d2b55', transparent: true, opacity, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.userData.shadow = opacity; m.renderOrder = -1;
  parent.add(m);
  return m;
}
