import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const LIGHT = new THREE.Vector3(-0.45, 0.75, 0.6).normalize();
const AMBER = new THREE.Color("#FBBD27");
const ORANGE = new THREE.Color("#F2903F");
const TEAL = new THREE.Color("#5CC8CC");
const WHITE = new THREE.Color("#FFF6E6");
const GREY = new THREE.Color("#8D8A83");

// Seeded, so the room is identical on every visit.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const place = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) =>
  geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
const box = (w, h, d, ...p) => place(new THREE.BoxGeometry(w, h, d), ...p);
const ball = (rx, ry, rz, ...p) =>
  place(new THREE.SphereGeometry(1, 32, 24).scale(rx, ry, rz), ...p);

function helmetParts([x, , z]) {
  const y = 1.75;
  const dome = new THREE.SphereGeometry(1.12, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2)
    .scale(1, 1.05, 1.12)
    .translate(x, y, z);
  const brim = new THREE.CylinderGeometry(1.24, 1.3, 0.1, 48)
    .scale(1, 1, 1.12)
    .translate(x, y, z + 0.08);
  const ridge = new THREE.TorusGeometry(1.17, 0.075, 8, 40, Math.PI)
    .rotateY(Math.PI / 2)
    .scale(1.6, 1.05, 1.1)
    .translate(x, y, z);
  return {
    solid: [dome, brim, ridge],
    // The two omni cameras on the front of the helmet
    accent: [
      box(0.42, 0.42, 0.32, x - 0.68, y + 0.42, z + 1),
      box(0.42, 0.42, 0.32, x + 0.68, y + 0.42, z + 1),
    ],
    stand: [
      place(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 40), x, 1.58, z),
      place(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 16), x, 0.8, z),
      place(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 40), x, 0.04, z),
    ],
  };
}

function dogParts([x, , z]) {
  const g = [
    ball(0.5, 0.62, 0.52, 0, 0.62, 0),
    ball(0.45, 0.45, 0.42, 0, 0.92, 0.2),
    ball(0.47, 0.41, 0.38, 0, 1.44, 0.28),
    ball(0.15, 0.12, 0.2, 0, 1.31, 0.62),
    place(new THREE.ConeGeometry(0.17, 0.46, 14), -0.25, 1.88, 0.24, 0, 0, 0),
    place(new THREE.ConeGeometry(0.17, 0.46, 14), 0.25, 1.88, 0.24, 0, 0, 0),
    ball(0.13, 0.42, 0.14, -0.22, 0.36, 0.5),
    ball(0.13, 0.42, 0.14, 0.22, 0.36, 0.5),
    ball(0.3, 0.36, 0.28, 0.5, 0.95, -0.3),
  ];
  const turn = (geo) => geo.rotateY(-0.22).translate(x, 0, z);
  return {
    fur: g.map(turn),
    face: [
      ball(0.1, 0.075, 0.14, 0, 1.36, 0.84),
      ball(0.075, 0.085, 0.2, -0.19, 1.54, 0.64),
      ball(0.075, 0.085, 0.2, 0.19, 1.54, 0.64),
    ].map(turn),
  };
}

function heartGeometry([x, y, z]) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.75);
  s.bezierCurveTo(-0.3, -0.45, -0.85, -0.1, -0.85, 0.32);
  s.bezierCurveTo(-0.85, 0.85, -0.2, 0.9, 0, 0.45);
  s.bezierCurveTo(0.2, 0.9, 0.85, 0.85, 0.85, 0.32);
  s.bezierCurveTo(0.85, -0.1, 0.3, -0.45, 0, -0.75);
  return new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelSize: 0.05, bevelThickness: 0.08 }).translate(x, y, z - 0.12);
}

function bubbleGeometry([x, y, z]) {
  const [w, h, r] = [0.98, 0.58, 0.28];
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(-0.45, -h);
  s.lineTo(-0.62, -h - 0.36);
  s.lineTo(-0.05, -h);
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  return new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false }).translate(x, y + 0.18, z - 0.12);
}

export function buildRoom(count, { objects, bounds: ROOM }) {
  const at = (key) => objects.find((o) => o.key === key).at;
  const rnd = seeded(7);
  const pos = [];
  const col = [];
  const ids = [];
  const rand = [];
  const size = [];
  const occluders = [];
  const c = new THREE.Color();

  const push = (x, y, z, color, bright, id, s = 1) => {
    pos.push(x, y, z);
    c.copy(color).multiplyScalar(bright);
    col.push(c.r, c.g, c.b);
    ids.push(id);
    rand.push(rnd());
    size.push(s);
  };

  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const view = new THREE.Vector3();
  // Shade each point by its surface so shapes stay readable as a cloud of dots.
  const surface = (geos, amount, id, colorA, { colorB, fuzz = 0, bright = 1, s = 1, solid = true } = {}) => {
    const plain = geos.map((g) => (g.index ? g.toNonIndexed() : g.clone()));
    const merged = mergeGeometries(plain);
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(merged));
    sampler.setRandomGenerator?.(rnd);
    sampler.build();
    const mix = new THREE.Color();
    for (let i = 0; i < amount * count; i++) {
      sampler.sample(p, n);
      view.set(-p.x, 3.2 - p.y, 15 - p.z).normalize();
      const rim = Math.pow(1 - Math.abs(n.dot(view)), 2);
      const lit = 0.26 + 0.95 * Math.max(0, n.dot(LIGHT)) + 0.7 * rim;
      if (fuzz) p.addScaledVector(n, rnd() * rnd() * fuzz);
      mix.copy(colorA);
      if (colorB) mix.lerp(colorB, rnd());
      push(p.x, p.y, p.z, mix, lit * bright, id, s);
    }
    if (solid) occluders.push(merged);
  };

  const line = (pts, amount, id, color, bright = 1, s = 1) => {
    const curve = new THREE.CurvePath();
    for (let i = 1; i < pts.length; i++)
      curve.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i - 1]), new THREE.Vector3(...pts[i])));
    const total = Math.round(amount * count);
    for (let i = 0; i < total; i++) {
      curve.getPoint(i / total, p);
      push(p.x + (rnd() - 0.5) * 0.02, p.y + (rnd() - 0.5) * 0.02, p.z, color, bright, id, s);
    }
  };

  // Floor: rings spreading from the scanner, the way a spinning laser sees it
  for (let i = 0; i < 0.17 * count; i++) {
    const r = 0.7 + Math.floor(rnd() * 34) * 0.3;
    const a = rnd() * Math.PI * 2;
    const x = Math.cos(a) * r + (rnd() - 0.5) * 0.04;
    const z = Math.sin(a) * r + 1.2;
    if (Math.abs(x) > ROOM.x || z < ROOM.back || z > ROOM.front) continue;
    push(x, 0, z, GREY, 0.95 - r * 0.045, 0);
  }
  // Walls: stacked scan rows, with a doorway and windows left open
  const window1 = (x, y) => x > -2.9 && x < -0.2 && y > 1.6 && y < 3;
  const door = (z, y) => z > -2.4 && z < 0 && y < 3.6;
  for (let i = 0; i < 0.2 * count; i++) {
    const y = Math.floor(rnd() * 40) * (ROOM.y / 40) + rnd() * 0.03;
    const u = rnd();
    if (u < 0.52) {
      const x = (rnd() * 2 - 1) * ROOM.x;
      if (!window1(x, y)) push(x, y, ROOM.back, GREY, 0.42 + 0.16 * rnd(), 0);
    } else {
      const z = ROOM.back + rnd() * (ROOM.front - ROOM.back);
      const side = u < 0.76 ? -1 : 1;
      if (!(side === -1 && door(z, y))) push(side * ROOM.x, y, z, GREY, 0.4 + 0.16 * rnd(), 0);
    }
  }
  // Structural edges
  const { x: X, y: Y, back: B, front: F } = ROOM;
  [
    [[-X, 0, B], [X, 0, B]], [[-X, Y, B], [X, Y, B]], [[-X, 0, B], [-X, Y, B]], [[X, 0, B], [X, Y, B]],
    [[-X, 0, F], [-X, 0, B]], [[X, 0, F], [X, 0, B]], [[-X, Y, F], [-X, Y, B]], [[X, Y, F], [X, Y, B]],
  ].forEach((e) => line(e, 0.007, 0, WHITE, 0.8));
  line([[-2.9, 1.6, B], [-0.2, 1.6, B], [-0.2, 3, B], [-2.9, 3, B], [-2.9, 1.6, B]], 0.008, 0, WHITE, 0.6);
  line([[-1.55, 1.6, B], [-1.55, 3, B]], 0.002, 0, WHITE, 0.6);
  line([[-X, 0, -2.4], [-X, 3.6, -2.4], [-X, 3.6, 0], [-X, 0, 0]], 0.007, 0, WHITE, 0.6);

  // Helmet
  const [hatX, , hatZ] = at("helmet");
  const helmet = helmetParts(at("helmet"));
  surface(helmet.solid, 0.17, 1, AMBER, { colorB: ORANGE, bright: 1.15 });
  surface(helmet.accent, 0.025, 1, WHITE, { bright: 1.2 });
  surface(helmet.stand, 0.04, 0, GREY, { bright: 0.7 });
  [-0.68, 0.68].forEach((dx) => {
    const ring = Array.from({ length: 21 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2;
      return [hatX + dx + Math.cos(a) * 0.12, 2.17 + Math.sin(a) * 0.12, hatZ + 1.17];
    });
    line(ring, 0.003, 1, AMBER, 1.3);
  });

  // Angstrom: a browser window whose page is a house blueprint
  const [sx, sy, sz] = at("screen");
  const L = (pts, amount, bright = 1.1) =>
    line(pts.map(([x, y]) => [sx + x, sy + y, sz]), amount, 2, TEAL, bright);
  L([[-1.8, -1.2], [1.8, -1.2], [1.8, 1.2], [-1.8, 1.2], [-1.8, -1.2]], 0.022, 1.25);
  L([[-1.8, 0.86], [1.8, 0.86]], 0.007);
  [-1.6, -1.42, -1.24].forEach((x) => L([[x, 1.0], [x + 0.07, 1.06]], 0.0015, 1.5));
  L([[-1.1, -0.9], [-1.1, 0.05], [0, 0.65], [1.1, 0.05], [1.1, -0.9], [-1.1, -0.9]], 0.018);
  L([[-1.1, 0.05], [1.1, 0.05]], 0.006, 0.8);
  L([[-0.2, -0.9], [-0.2, -0.3], [0.2, -0.3], [0.2, -0.9]], 0.006);
  L([[-0.85, -0.55], [-0.45, -0.55], [-0.45, -0.2], [-0.85, -0.2], [-0.85, -0.55]], 0.006);
  L([[0.45, -0.55], [0.85, -0.55], [0.85, -0.2], [0.45, -0.2], [0.45, -0.55]], 0.006);
  L([[-1.1, -1.05], [1.1, -1.05]], 0.004, 0.7);
  L([[1.35, -0.9], [1.35, 0.65]], 0.003, 0.7);
  surface([box(3.6, 2.4, 0.05, sx, sy, sz - 0.05)], 0.015, 2, TEAL, { bright: 0.35 });

  // HR chatbot
  surface([bubbleGeometry(at("chat"))], 0.055, 3, AMBER, { colorB: ORANGE, bright: 0.85 });
  const [bx, by, bz] = at("chat");
  surface([-0.42, 0, 0.42].map((dx) => ball(0.12, 0.12, 0.08, bx + dx, by + 0.18, bz + 0.18)), 0.012, 3, WHITE, { bright: 1.5 });

  // HeartTrend, with an ECG trace running through it
  surface([heartGeometry(at("heart"))], 0.055, 4, ORANGE, { colorB: AMBER, bright: 0.85 });
  const [hx, hy, hz] = at("heart");
  line(
    [[-1.05, 0], [-0.5, 0], [-0.32, 0.2], [-0.15, -0.35], [0.08, 0.6], [0.28, -0.25], [0.42, 0], [1.05, 0]]
      .map(([x, y]) => [hx + x, hy + y, hz + 0.32]),
    0.02, 4, WHITE, 1.4
  );
  surface([box(0.06, hy - 0.8, 0.06, hx, (hy - 0.8) / 2, hz), box(0.9, 0.06, 0.6, hx, 0.03, hz)], 0.008, 0, GREY, { bright: 0.8 });

  // Recommendation system: a shelf, with the recommended items lit up
  const [kx, , kz] = at("shelf");
  const frame = [box(0.08, 3.4, 0.8, kx - 1.1, 1.7, kz), box(0.08, 3.4, 0.8, kx + 1.1, 1.7, kz)];
  [0.05, 1.15, 2.25, 3.35].forEach((y) => frame.push(box(2.2, 0.07, 0.8, kx, y, kz)));
  surface(frame, 0.04, 5, GREY, { bright: 1.1 });
  const items = [];
  const picks = [];
  [0.1, 1.2, 2.3].forEach((y, row) => {
    [-0.78, -0.27, 0.24, 0.75].forEach((dx, i) => {
      const h = 0.45 + rnd() * 0.35;
      const isPick = (row === 1 && i === 2) || (row === 2 && i === 0) || (row === 0 && i === 3);
      (isPick ? picks : items).push(box(0.36, h, 0.4, kx + dx, y + h / 2, kz));
    });
  });
  surface(items, 0.03, 5, GREY, { bright: 0.8 });
  surface(picks, 0.022, 5, AMBER, { bright: 1.4 });

  // The dog
  const dog = dogParts(at("dog"));
  surface(dog.fur, 0.1, 6, WHITE, { fuzz: 0.09, bright: 0.85 });
  occluders.push(...dog.face);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(col, 3));
  geometry.setAttribute("aId", new THREE.Float32BufferAttribute(ids, 1));
  geometry.setAttribute("aRand", new THREE.Float32BufferAttribute(rand, 1));
  geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
  return { geometry, occluders };
}
