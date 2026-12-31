import * as T from 'three';

/* corners of every solid part, in the view's own axes, so a camera can frame them exactly */
export function fitPoints(root, yaw, pitch) {
  const back = new T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const right = new T.Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const pts = [], v = new T.Vector3();
  root.updateMatrixWorld(true);
  root.traverseVisible((m) => {
    if (!m.isMesh || m.userData.shadow !== undefined) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox;
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld);
      pts.push([v.dot(right), v.dot(up), v.dot(back)]);
    }
  });
  const mid = [0, 1, 2].map((k) => {
    let a = Infinity, z = -Infinity;
    for (const p of pts) { a = Math.min(a, p[k]); z = Math.max(z, p[k]); }
    return (a + z) / 2;
  });
  for (const p of pts) for (let k = 0; k < 3; k++) p[k] -= mid[k];
  const centre = new T.Vector3().addScaledVector(right, mid[0]).addScaledVector(up, mid[1]).addScaledVector(back, mid[2]);
  return { pts, centre, back };
}

/* wf, hf: the share of the view's width and height the object may use */
export function fitDistance({ pts }, camera, wf = 1, hf = 1) {
  const t = Math.tan(camera.fov * Math.PI / 360);
  let d = 0;
  for (const [x, y, z] of pts) d = Math.max(d, Math.abs(x) / (t * camera.aspect * wf) + z, Math.abs(y) / (t * hf) + z);
  return d;
}
