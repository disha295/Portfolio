import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

const theme = (name) => {
  const [r, g, b] = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
};

// points are [x, y, z] in the dataset frame (z up)
export const createScene = (host, gt) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  host.appendChild(renderer.domElement);

  const mid = [0, 1, 2].map((i) => (Math.min(...gt.map((p) => p[i])) + Math.max(...gt.map((p) => p[i]))) / 2);
  const floor = Math.min(...gt.map((p) => p[2])) - mid[2] - 0.4;
  const world = (p) => [p[0] - mid[0], p[2] - mid[2], mid[1] - p[1]];
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);

  const made = [];
  const line = (width, opacity) => {
    const material = new LineMaterial({ linewidth: width, transparent: true, opacity });
    const geometry = new LineGeometry();
    const object = new Line2(geometry, material);
    object.frustumCulled = false;
    scene.add(object);
    made.push(geometry, material);
    return { object, geometry, material };
  };
  const set = (l, points) => l.geometry.setPositions(points.flatMap(world));
  const truth = line(2, 0.75);
  set(truth, gt);
  const estimate = line(4, 1);
  const shadow = line(2, 0.18);
  set(shadow, gt.map((p) => [p[0], p[1], floor + mid[2]]));

  const grid = new THREE.GridHelper(16, 16);
  grid.position.y = floor;
  grid.material.transparent = true;
  grid.material.opacity = 0.22;
  scene.add(grid);
  made.push(grid.geometry, grid.material);

  const paint = new THREE.MeshBasicMaterial();
  const drone = new THREE.Group();
  const arm = new THREE.BoxGeometry(0.75, 0.05, 0.07);
  const rotor = new THREE.TorusGeometry(0.17, 0.022, 8, 24);
  const body = new THREE.BoxGeometry(0.2, 0.1, 0.2);
  drone.add(new THREE.Mesh(body, paint));
  for (const turn of [Math.PI / 4, -Math.PI / 4]) {
    const bar = new THREE.Mesh(arm, paint);
    bar.rotation.y = turn;
    drone.add(bar);
  }
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const ring = new THREE.Mesh(rotor, paint);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x * 0.265, 0.04, z * 0.265);
    drone.add(ring);
  }
  scene.add(drone);
  made.push(paint, arm, rotor, body);

  return {
    // errors: metres per point, or null for one flat colour
    setEstimate(points, errors, max) {
      set(estimate, points);
      estimate.errors = errors;
      estimate.max = max;
      if (errors) estimate.geometry.setColors(new Float32Array(errors.length * 3));
    },
    render({ yaw, pitch, step }) {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const far = 19.5 * Math.max(1, 1.35 / camera.aspect);
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * far, Math.sin(pitch) * far, Math.cos(yaw) * Math.cos(pitch) * far);
      camera.lookAt(0, -0.3, 0);

      const on = theme("--onNight");
      truth.material.color.copy(on);
      shadow.material.color.copy(on);
      grid.material.color.copy(on);
      paint.color.copy(on);
      const { errors, max, material } = estimate;
      if (material.vertexColors !== Boolean(errors)) {
        material.vertexColors = Boolean(errors);
        material.needsUpdate = true;
      }
      if (errors) {
        material.color.set(0xffffff);
        const [lo, hi] = [theme("--design"), theme("--accent")];
        const tint = errors.map((e) => lo.clone().lerp(hi, Math.min(1, e / (max || 1))));
        estimate.geometry.setColors(tint.flatMap((k) => [k.r, k.g, k.b]));
      } else material.color.copy(theme("--accent"));
      for (const m of [truth.material, estimate.object.material, shadow.material]) m.resolution.set(w, h);
      drone.position.set(...world(gt[step]));
      const ahead = world(gt[Math.min(gt.length - 1, step + 6)]);
      drone.rotation.y = Math.atan2(ahead[0] - drone.position.x, ahead[2] - drone.position.z);
      renderer.render(scene, camera);
    },
    dispose() {
      made.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
};
