// The sample office used by InspectRoom. All units are metres, seen from inside.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

const HX = 3.6;
const HZ = 3.2;
const H = 2.8;
const T = 0.2;
export const EYE = [0.2, 1.6, 0.7];

// Small seeded noise so the surfaces look the same on every visit
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const createRoom = (renderer) => {
  seed = 7;
  RectAreaLightUniformsLib.init();
  const scene = new THREE.Scene();
  const items = {};
  const solids = [];
  const trash = [];
  const keep = (x) => (trash.push(x), x);

  const canvasTex = (w, h, draw, repeat) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = keep(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(...repeat);
    }
    return t;
  };
  const speckle = (base, dots, n, size) => (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      g.fillStyle = dots[(rand() * dots.length) | 0];
      g.fillRect(rand() * w, rand() * h, size, size);
    }
  };
  const wood = (base, grain) => (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = grain;
      g.globalAlpha = 0.08 + rand() * 0.22;
      g.lineWidth = 0.6 + rand() * 2.4;
      const x = rand() * w;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + rand() * 14 - 7, h * 0.3, x + rand() * 14 - 7, h * 0.7, x + rand() * 8 - 4, h);
      g.stroke();
    }
    g.globalAlpha = 1;
  };

  const mat = (color, roughness = 0.85, extra) => keep(new THREE.MeshStandardMaterial({ color, roughness, ...extra }));
  const wallMat = mat("#dcd8d0", 0.95, { map: canvasTex(256, 256, speckle("#f4f2ee", ["#eceae5", "#fbfaf7"], 2600, 2), [3, 2]) });
  const trim = mat("#f1efea", 0.6);
  const baseboard = mat("#5b5a57", 0.7);
  const alu = mat("#585e66", 0.4, { metalness: 0.65 });
  const steel = mat("#b9bdc2", 0.3, { metalness: 0.85 });
  const dark = mat("#26282b", 0.6);
  const plate = mat("#fbfaf6", 0.35);
  const doorWood = mat("#ffffff", 0.55, { map: canvasTex(256, 512, wood("#a9815a", "#5a3a22")) });
  const deskWood = mat("#ffffff", 0.45, { map: canvasTex(512, 256, wood("#c3a27c", "#7b5534")) });
  const laminate = mat("#8f9a98", 0.5);
  const counterMat = mat("#ffffff", 0.3, { map: canvasTex(256, 256, speckle("#4a4c4f", ["#5d6064", "#34363a", "#7b7d80"], 3500, 2), [2, 1]) });
  const fabric = mat("#ffffff", 1, { map: canvasTex(128, 128, speckle("#3d5066", ["#47607a", "#32455a"], 2400, 2), [2, 2]) });

  const add = (parent, geo, material, x, y, z, { cast = true, solid = true, item } = {}) => {
    const m = new THREE.Mesh(keep(geo), material);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    m.userData.item = item;
    parent.add(m);
    if (solid) solids.push(m);
    return m;
  };
  const box = (parent, w, h, d, material, x, y, z, o) => add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, o);
  const soft = (parent, w, h, d, material, x, y, z, r = 0.015, o) => add(parent, new RoundedBoxGeometry(w, h, d, 2, r), material, x, y, z, o);
  const cyl = (parent, r1, r2, h, material, x, y, z, o) => add(parent, new THREE.CylinderGeometry(r1, r2, h, 24), material, x, y, z, o);
  const group = (parent, x = 0, y = 0, z = 0, ry = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    parent.add(g);
    return g;
  };

  // Soft contact shadows, standing in for ambient occlusion
  const fade = canvasTex(8, 128, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "rgba(20,18,16,0)");
    grad.addColorStop(0.6, "rgba(20,18,16,0.25)");
    grad.addColorStop(1, "rgba(20,18,16,0.85)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 128);
  });
  const blob = canvasTex(128, 128, (g) => {
    const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    grad.addColorStop(0, "rgba(10,8,6,0.9)");
    grad.addColorStop(0.55, "rgba(10,8,6,0.45)");
    grad.addColorStop(1, "rgba(10,8,6,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  });
  const shade = (parent, map, w, h, opacity, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(w, h)),
      keep(new THREE.MeshBasicMaterial({ map, opacity, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    );
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz, "XYZ");
    m.renderOrder = 1;
    parent.add(m);
    return m;
  };

  // Floor: carpet tiles
  const carpet = canvasTex(512, 512, (g, w) => {
    speckle("#8b8a85", ["#9a9993", "#7a7974", "#868680", "#a3a199"], 26000, 2)(g, w, w);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        g.fillStyle = (i + j) % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
        g.fillRect(i * 256, j * 256, 256, 256);
      }
    g.fillStyle = "rgba(40,38,34,0.35)";
    for (const k of [0, 256]) {
      g.fillRect(k, 0, 2, w);
      g.fillRect(0, k, w, 2);
    }
  }, [HX, HZ]);
  box(scene, HX * 2 + T * 2, T, HZ * 2 + T * 2, mat("#ffffff", 1, { map: carpet }), 0, -T / 2, 0);

  // Suspended ceiling: tiles, T-bar grid, two light panels
  const tile = canvasTex(256, 256, speckle("#efede8", ["#d9d6cf", "#e3e0da", "#f7f6f2"], 2200, 2), [12, 10.7]);
  box(scene, HX * 2 + T * 2, T, HZ * 2 + T * 2, mat("#e9e7e2", 1, { map: tile, emissive: "#33312d" }), 0, H + T / 2, 0);
  const bar = mat("#c9c7c1", 0.5);
  for (let x = -HX + 0.6; x < HX - 0.1; x += 0.6) box(scene, 0.022, 0.012, HZ * 2, bar, x, H - 0.006, 0, { cast: false });
  for (let z = -HZ + 0.6; z < HZ - 0.1; z += 0.6) box(scene, HX * 2, 0.011, 0.022, bar, 0, H - 0.0055, z, { cast: false });
  const glow = keep(new THREE.MeshBasicMaterial({ color: "#fffdf4", toneMapped: false }));
  for (const [x, z, power] of [[-0.9, -0.5, 6], [1.5, 0.7, 6], [-2.1, 0.7, 6], [-0.3, 1.9, 7]]) {
    box(scene, 0.57, 0.01, 0.57, glow, x, H - 0.016, z, { cast: false });
    const l = new THREE.RectAreaLight("#fff1dc", power, 0.6, 0.6);
    l.position.set(x, H - 0.03, z);
    l.rotation.x = -Math.PI / 2;
    scene.add(l);
  }

  // Each wall has its own frame: x runs left to right as you face it, z comes into the room
  const north = group(scene, 0, 0, -HZ);
  const south = group(scene, 0, 0, HZ, Math.PI);
  const east = group(scene, HX, 0, 0, -Math.PI / 2);
  const west = group(scene, -HX, 0, 0, Math.PI / 2);

  for (const [wall, len] of [[south, HX * 2], [east, HZ * 2], [west, HZ * 2]]) box(wall, len, H + T, T, wallMat, 0, (H + T) / 2, -T / 2);

  // North wall is built around the three window openings so daylight comes through
  const WW = 1.4;
  const SILL = 0.95;
  const HEAD = 2.3;
  const centres = [-2.05, 0, 2.05];
  const edges = [-HX - T, ...centres.flatMap((c) => [c - WW / 2, c + WW / 2]), HX + T];
  for (let i = 0; i < edges.length; i += 2) box(north, edges[i + 1] - edges[i], H + T, T, wallMat, (edges[i] + edges[i + 1]) / 2, (H + T) / 2, -T / 2);
  const glass = keep(new THREE.MeshBasicMaterial({ color: "#d6ecff", transparent: true, opacity: 0.09, depthWrite: false }));
  centres.forEach((c, i) => {
    box(north, WW, SILL, T, wallMat, c, SILL / 2, -T / 2);
    box(north, WW, H + T - HEAD, T, wallMat, c, (H + T + HEAD) / 2, -T / 2);
    const id = `window${i + 1}`;
    const g = (items[id] = group(north, c, 0, 0));
    const o = { item: id };
    const h = HEAD - SILL;
    const mid = SILL + h / 2;
    for (const y of [SILL + 0.025, HEAD - 0.025]) box(g, WW, 0.05, 0.07, alu, 0, y, -0.12, o);
    for (const x of [-WW / 2 + 0.025, 0, WW / 2 - 0.025]) box(g, 0.05, h - 0.1, 0.07, alu, x, mid, -0.12, o);
    box(g, WW - 0.1, 0.035, 0.05, alu, 0, SILL + h * 0.7, -0.12, o);
    box(g, WW + 0.08, 0.035, 0.2, trim, 0, SILL + 0.01, -0.07, o);
    add(g, new THREE.PlaneGeometry(WW - 0.1, h - 0.1), glass, 0, mid, -0.13, { cast: false, solid: false });
  });

  // Outside: sky and a hazy skyline
  const outside = canvasTex(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#9fc4ea");
    sky.addColorStop(0.65, "#e6f0f8");
    sky.addColorStop(1, "#f6f4ee");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (const [colour, base, tall] of [["#c3d0dd", 0.66, 0.24], ["#a9b8c6", 0.74, 0.18]])
      for (let x = 0; x < w; ) {
        const bw = 34 + rand() * 80;
        const bh = h * tall * (0.3 + rand() * 0.9);
        g.fillStyle = colour;
        g.fillRect(x, h * base - bh, bw, h);
        g.fillStyle = "rgba(255,255,255,0.35)";
        for (let y = h * base - bh + 8; y < h * base; y += 13) g.fillRect(x + 5, y, bw - 10, 4);
        x += bw + rand() * 16;
      }
    g.fillStyle = "#93a383";
    for (let x = 0; x < w; x += 22) {
      g.beginPath();
      g.arc(x, h * 0.8 + rand() * 14, 18 + rand() * 16, 0, 7);
      g.fill();
    }
    g.fillRect(0, h * 0.8, w, h);
  });
  const sky = new THREE.Mesh(keep(new THREE.PlaneGeometry(11, 4.6)), keep(new THREE.MeshBasicMaterial({ map: outside, toneMapped: false })));
  sky.position.set(0, 1.55, -HZ - 0.75);
  scene.add(sky);

  // Baseboards, split around the two doors
  const skirt = (wall, from, to) => box(wall, to - from, 0.1, 0.012, baseboard, (from + to) / 2, 0.05, 0.006, { cast: false });
  skirt(north, -HX, HX);
  skirt(west, -HZ, HZ);
  for (const wall of [east, south]) {
    const half = wall === east ? HZ : HX;
    skirt(wall, -half, 1.2 - 0.55);
    skirt(wall, 1.2 + 0.55, half);
  }

  // Doors: frame, slab, vision lite, lever, hinges
  [east, south].forEach((wall, i) => {
    const id = `door${i + 1}`;
    const g = (items[id] = group(wall, 1.2, 0, 0));
    const o = { item: id };
    for (const x of [-0.5, 0.5]) box(g, 0.075, 2.15, 0.055, alu, x, 1.075, 0.027, o);
    box(g, 1.075, 0.075, 0.055, alu, 0, 2.185, 0.027, o);
    box(g, 0.92, 2.14, 0.03, doorWood, 0, 1.075, 0.012, o);
    box(g, 0.19, 0.72, 0.008, alu, 0.22, 1.55, 0.03, o);
    box(g, 0.14, 0.67, 0.01, mat("#b4c6d2", 0.08, { metalness: 0.5 }), 0.22, 1.55, 0.032, o);
    box(g, 0.84, 0.2, 0.006, steel, 0, 0.14, 0.03, o);
    const rose = cyl(g, 0.033, 0.033, 0.02, steel, -0.36, 1.02, 0.037, o);
    rose.rotation.x = Math.PI / 2;
    const neck = cyl(g, 0.011, 0.011, 0.05, steel, -0.36, 1.02, 0.065, o);
    neck.rotation.x = Math.PI / 2;
    soft(g, 0.15, 0.024, 0.02, steel, -0.29, 1.02, 0.09, 0.009, o);
    for (const y of [0.35, 1.1, 1.85]) box(g, 0.012, 0.1, 0.012, steel, 0.462, y, 0.032, o);
  });

  const wallPlate = (id, wall, x, y, kind) => {
    const g = (items[id] = group(wall, x, y, 0));
    const o = { item: id };
    soft(g, 0.1, 0.15, 0.014, plate, 0, 0, 0.007, 0.006, o);
    if (kind === "switch") {
      soft(g, 0.042, 0.078, 0.016, trim, 0, 0, 0.016, 0.005, o).rotation.x = -0.12;
    } else {
      for (const oy of [-0.034, 0.034]) {
        for (const ox of [-0.016, 0.016]) box(g, 0.006, 0.022, 0.003, dark, ox, oy + 0.006, 0.0145, o);
        const earth = cyl(g, 0.006, 0.006, 0.003, dark, 0, oy - 0.016, 0.0145, o);
        earth.rotation.x = Math.PI / 2;
      }
    }
  };
  wallPlate("switch1", east, 0.45, 1.18, "switch");
  wallPlate("switch2", south, 0.45, 1.18, "switch");
  wallPlate("outlet1", north, -2.95, 0.36, "outlet");
  wallPlate("outlet2", east, -1.5, 0.36, "outlet");
  wallPlate("outlet3", west, 0.1, 1.14, "outlet");

  // Base cabinets and counter on the west wall
  [-0.34, 0.6].forEach((x, i) => {
    const id = `cabinet${i + 1}`;
    const g = (items[id] = group(west, x, 0, 0));
    const o = { item: id };
    box(g, 0.91, 0.76, 0.55, laminate, 0, 0.48, 0.275, o);
    box(g, 0.91, 0.1, 0.48, dark, 0, 0.05, 0.24, o);
    soft(g, 0.89, 0.17, 0.022, laminate, 0, 0.765, 0.562, 0.006, o);
    box(g, 0.22, 0.016, 0.022, steel, 0, 0.775, 0.592, o);
    for (const s of [-1, 1]) {
      soft(g, 0.438, 0.55, 0.022, laminate, s * 0.224, 0.39, 0.562, 0.006, o);
      box(g, 0.016, 0.16, 0.022, steel, s * 0.05, 0.54, 0.592, o);
    }
  });
  soft(west, 1.94, 0.045, 0.62, counterMat, 0.13, 0.885, 0.31, 0.01);
  box(west, 1.94, 0.1, 0.02, counterMat, 0.13, 0.955, 0.012);
  soft(west, 0.24, 0.3, 0.28, dark, -0.55, 1.06, 0.22, 0.04);
  cyl(west, 0.042, 0.037, 0.1, mat("#c9594a", 0.35), 0.62, 0.958, 0.36);
  cyl(west, 0.042, 0.037, 0.1, plate, 0.75, 0.958, 0.27);

  // Whiteboard, south wall
  soft(south, 1.5, 0.95, 0.03, alu, -1.7, 1.55, 0.015, 0.008);
  const board = canvasTex(512, 320, (g, w, h) => {
    g.fillStyle = "#fbfcfc";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#3a5a8c";
    g.lineWidth = 3;
    g.strokeRect(40, 50, 200, 140);
    g.strokeRect(140, 50, 100, 70);
    g.strokeStyle = "#b9473b";
    for (let y = 60; y < 230; y += 36) {
      g.beginPath();
      g.moveTo(290, y);
      for (let x = 300; x < 460 - rand() * 60; x += 12) g.lineTo(x, y + rand() * 8 - 4);
      g.stroke();
    }
  });
  add(south, new THREE.PlaneGeometry(1.44, 0.89), mat("#ffffff", 0.2, { map: board }), -1.7, 1.55, 0.031, { cast: false });

  // A shelf of binders over the counter, a clock by the far outlet
  soft(west, 1.5, 0.035, 0.24, deskWood, 0.13, 1.68, 0.12, 0.008);
  const spines = ["#3f5a78", "#d9d4c8", "#3f6b62", "#c9594a", "#56585c"].map((c) => mat(c, 0.7));
  for (let i = 0, x = -0.52; i < 13; i++) {
    const w = 0.04 + rand() * 0.03;
    const h = 0.24 + rand() * 0.07;
    soft(west, w, h, 0.18, spines[(i * 3) % 5], x + w / 2, 1.7 + h / 2, 0.11, 0.005);
    x += w + 0.006;
  }
  cyl(west, 0.07, 0.055, 0.13, plate, 0.65, 1.763, 0.12);
  const clock = group(east, -0.55, 1.95, 0);
  cyl(clock, 0.19, 0.19, 0.035, dark, 0, 0, 0.018).rotation.x = Math.PI / 2;
  cyl(clock, 0.165, 0.165, 0.038, plate, 0, 0, 0.02).rotation.x = Math.PI / 2;
  box(clock, 0.012, 0.11, 0.004, dark, 0, 0.05, 0.042);
  box(clock, 0.085, 0.012, 0.004, dark, 0.037, 0, 0.042);

  // Desk, monitor, keyboard, mug
  const desk = group(scene, 1.85, 0, -2.3);
  soft(desk, 1.5, 0.04, 0.72, deskWood, 0, 0.74, 0, 0.01);
  for (const x of [-0.68, 0.68]) {
    box(desk, 0.045, 0.72, 0.045, dark, x, 0.36, -0.28);
    box(desk, 0.045, 0.72, 0.045, dark, x, 0.36, 0.28);
    box(desk, 0.045, 0.04, 0.6, dark, x, 0.7, 0);
  }
  box(desk, 1.32, 0.28, 0.018, dark, 0, 0.55, -0.3);
  soft(desk, 0.6, 0.36, 0.028, dark, 0.05, 1.07, -0.18, 0.008);
  add(desk, new THREE.PlaneGeometry(0.565, 0.325), mat("#1b2736", 0.15, { emissive: "#16273b" }), 0.05, 1.07, -0.165, { cast: false });
  box(desk, 0.05, 0.14, 0.03, dark, 0.05, 0.83, -0.2);
  soft(desk, 0.22, 0.012, 0.16, dark, 0.05, 0.766, -0.18, 0.005);
  soft(desk, 0.4, 0.018, 0.14, mat("#d9dadc", 0.5), 0.02, 0.769, 0.12, 0.006);
  soft(desk, 0.06, 0.025, 0.1, dark, 0.33, 0.772, 0.13, 0.012);
  cyl(desk, 0.04, 0.035, 0.095, mat("#e8e4da", 0.3), -0.45, 0.807, 0.05);
  soft(desk, 0.22, 0.03, 0.3, mat("#3f6b62", 0.7), 0.52, 0.775, -0.05, 0.006).rotation.y = 0.25;

  // Task chair
  const chair = group(scene, 1.55, 0, -1.58, 0.45);
  soft(chair, 0.5, 0.08, 0.48, fabric, 0, 0.48, 0, 0.035);
  soft(chair, 0.46, 0.55, 0.07, fabric, 0, 0.9, 0.26, 0.035).rotation.x = 0.09;
  box(chair, 0.07, 0.3, 0.025, dark, 0, 0.56, 0.27);
  cyl(chair, 0.028, 0.028, 0.34, steel, 0, 0.27, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = box(chair, 0.32, 0.035, 0.05, dark, Math.cos(a) * 0.16, 0.09, -Math.sin(a) * 0.16);
    leg.rotation.y = a;
    cyl(chair, 0.035, 0.035, 0.045, dark, Math.cos(a) * 0.31, 0.037, -Math.sin(a) * 0.31);
  }
  for (const s of [-1, 1]) {
    soft(chair, 0.055, 0.03, 0.28, dark, s * 0.29, 0.68, 0.04, 0.012);
    box(chair, 0.03, 0.2, 0.04, dark, s * 0.28, 0.57, 0.1);
  }

  // Plant in the north-east corner
  const plant = group(scene, 3.15, 0, -2.75);
  cyl(plant, 0.2, 0.15, 0.42, mat("#d8d2c6", 0.8), 0, 0.21, 0);
  const leafGeo = keep(new THREE.SphereGeometry(1, 8, 6));
  const leaves = ["#3f6b45", "#557f4f", "#335a3d"].map((c) => mat(c, 0.6));
  for (let i = 0; i < 150; i++) {
    const a = rand() * 6.28;
    const r = Math.sqrt(rand()) * 0.3;
    const leaf = new THREE.Mesh(leafGeo, leaves[i % 3]);
    leaf.position.set(Math.cos(a) * r, 0.55 + rand() * 0.75 * (1 - r), Math.sin(a) * r);
    leaf.scale.set(0.085, 0.012, 0.038);
    leaf.rotation.set(rand() - 0.5, rand() * 6.28, rand() - 0.5);
    leaf.castShadow = true;
    plant.add(leaf);
  }

  // AC vents: louvred ceiling diffusers, then a smoke detector
  const vent = mat("#e4e4e1", 0.4, { metalness: 0.25 });
  const hole = keep(new THREE.MeshBasicMaterial({ color: "#1d1f21" }));
  [[-1.5, -2.1], [1.5, -1.5], [-0.9, 2.1]].forEach(([x, z], i) => {
    const id = `vent${i + 1}`;
    const g = (items[id] = group(scene, x, H - 0.012, z));
    const o = { item: id, cast: false };
    box(g, 0.56, 0.004, 0.56, hole, 0, 0.004, 0, o);
    for (const s of [-0.28, 0.28]) {
      box(g, 0.6, 0.026, 0.045, vent, 0, -0.008, s, o);
      box(g, 0.045, 0.026, 0.52, vent, s, -0.008, 0, o);
    }
    for (let k = -3; k <= 3; k++) box(g, 0.52, 0.006, 0.048, vent, 0, -0.008, k * 0.072, o).rotation.x = k < 0 ? -0.6 : 0.6;
  });
  const smoke = (items.smoke1 = group(scene, 0.3, H - 0.012, -1.5));
  cyl(smoke, 0.11, 0.11, 0.022, plate, 0, -0.011, 0, { item: "smoke1" });
  cyl(smoke, 0.085, 0.055, 0.04, plate, 0, -0.042, 0, { item: "smoke1" });
  cyl(smoke, 0.008, 0.008, 0.006, keep(new THREE.MeshBasicMaterial({ color: "#d83a2e" })), 0.045, -0.063, 0, { item: "smoke1" });

  // Contact shadows along every edge of the room, and under the furniture
  for (const [wall, half] of [[north, HX], [south, HX], [east, HZ], [west, HZ]]) {
    shade(wall, fade, half * 2, 0.3, 0.3, 0, 0.15, 0.002);
    shade(wall, fade, half * 2, 0.45, 0.3, 0, H - 0.225, 0.002, 0, Math.PI);
    shade(wall, fade, H, 0.45, 0.28, -half + 0.225, H / 2, 0.003, 0, -Math.PI / 2);
    shade(wall, fade, H, 0.45, 0.28, half - 0.225, H / 2, 0.003, 0, Math.PI / 2);
    shade(wall, fade, half * 2, 0.5, 0.45, 0, 0.002, 0.25, -Math.PI / 2);
    shade(wall, fade, half * 2, 0.5, 0.22, 0, H - 0.014, 0.25, Math.PI / 2);
  }
  shade(scene, blob, 2.1, 1.3, 0.55, 1.85, 0.004, -2.3, -Math.PI / 2);
  shade(scene, blob, 0.9, 0.9, 0.6, 1.55, 0.005, -1.58, -Math.PI / 2);
  shade(scene, blob, 0.8, 0.8, 0.6, 3.15, 0.006, -2.75, -Math.PI / 2);
  shade(west, blob, 2.5, 0.95, 0.6, 0.13, 0.006, 0.45, -Math.PI / 2);

  // Daylight: a sun through the openings, soft light from each window, a gentle fill
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const env = keep(pmrem.fromScene(envScene, 0.04));
  envScene.dispose();
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.34;
  scene.add(new THREE.HemisphereLight("#f3f7ff", "#a89b8a", 1));
  const sun = new THREE.DirectionalLight("#ffe9c4", 2.7);
  sun.position.set(-2.6, 5.6, -10);
  sun.target.position.set(0, 0, -1.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 2, far: 20 });
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  keep(sun.shadow);
  for (const c of centres) {
    const l = new THREE.RectAreaLight("#dcebff", 2.6, WW, HEAD - SILL);
    l.position.set(c, (SILL + HEAD) / 2, -HZ + 0.02);
    l.rotation.y = Math.PI;
    scene.add(l);
  }

  scene.updateMatrixWorld(true);
  const bounds = Object.fromEntries(Object.entries(items).map(([id, g]) => [id, new THREE.Box3().setFromObject(g)]));

  return { scene, solids, bounds, dispose: () => trash.forEach((t) => t.dispose()) };
};
