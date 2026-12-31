// SE(3) Umeyama alignment without scale: the rotation R and translation t that best map est onto ref.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const centroid = (p) => p.reduce((s, v) => [s[0] + v[0] / p.length, s[1] + v[1] / p.length, s[2] + v[2] / p.length], [0, 0, 0]);
export const apply = (R, v) => [dot(R[0], v), dot(R[1], v), dot(R[2], v)];

// Jacobi rotations: eigenvectors of a symmetric 3x3, largest eigenvalue first.
const eigen = (m) => {
  const a = m.map((r) => [...r]);
  const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sweep = 0; sweep < 30; sweep++)
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(a[p][q]) < 1e-15) continue;
      const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]);
      const [c, s] = [Math.cos(th), Math.sin(th)];
      for (const M of [a, v])
        for (const row of M) [row[p], row[q]] = [c * row[p] - s * row[q], s * row[p] + c * row[q]];
      for (let k = 0; k < 3; k++) [a[p][k], a[q][k]] = [c * a[p][k] - s * a[q][k], s * a[p][k] + c * a[q][k]];
    }
  return [0, 1, 2].sort((i, j) => a[j][j] - a[i][i]).map((i) => v.map((row) => row[i]));
};

export const rmse = (a, b) => Math.sqrt(a.reduce((s, p, i) => s + Math.hypot(p[0] - b[i][0], p[1] - b[i][1], p[2] - b[i][2]) ** 2, 0) / a.length);

export const umeyama = (est, ref) => {
  const me = centroid(est);
  const mr = centroid(ref);
  const H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; // covariance of ref against est
  est.forEach((e, n) => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) H[i][j] += (ref[n][i] - mr[i]) * (e[j] - me[j]);
  });
  const HtH = [0, 1, 2].map((i) => [0, 1, 2].map((j) => H[0][i] * H[0][j] + H[1][i] * H[1][j] + H[2][i] * H[2][j]));
  const [v1, v2] = eigen(HtH);
  const u1 = unit(apply(H, v1));
  const u2 = unit(apply(H, v2));
  // Third axes from cross products keep R a rotation, never a reflection.
  const [u3, v3] = [cross(u1, u2), cross(v1, v2)];
  const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => u1[i] * v1[j] + u2[i] * v2[j] + u3[i] * v3[j]));
  const moved = apply(R, me);
  return { R, t: [mr[0] - moved[0], mr[1] - moved[1], mr[2] - moved[2]], from: me, to: mr };
};
