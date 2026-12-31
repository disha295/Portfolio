import * as T from 'three';

/* a small photo studio: gradient backdrop plus softboxes, turned into an environment map */
export function makeEnv(renderer, t) {
  const s = new T.Scene();
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { top: { value: new T.Color(t.top) }, mid: { value: new T.Color(t.mid) }, low: { value: new T.Color(t.low) } },
    vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 v; uniform vec3 top,mid,low;
      void main(){ float h=v.y; vec3 c = h>0. ? mix(mid,top,smoothstep(0.,.9,h)) : mix(mid,low,smoothstep(0.,.5,-h)); gl_FragColor=vec4(c,1.); }`,
  });
  s.add(new T.Mesh(new T.SphereGeometry(20, 48, 32), sky));
  const box = (w, h, pos, color, power) => {
    const m = new T.ShaderMaterial({
      side: T.DoubleSide, transparent: true, depthWrite: false,
      uniforms: { c: { value: new T.Color(color).multiplyScalar(power) } },
      vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 u; uniform vec3 c; void main(){ float a=(1.-smoothstep(.55,1.,abs(u.x)))*(1.-smoothstep(.55,1.,abs(u.y))); gl_FragColor=vec4(c,a); }',
    });
    const q = new T.Mesh(new T.PlaneGeometry(w, h), m);
    q.position.set(...pos); q.lookAt(0, 0, 0); s.add(q);
  };
  box(11, 8, [-7, 9, 6], t.key, 2.6);
  box(2.2, 12, [11, 2, 1], t.fill, 1.7);
  box(9, 2.2, [2, 6, -10], t.rim, 2.0);
  box(3, 7, [-11, 1, -2], t.fill, 0.9);
  const pm = new T.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.015);
  pm.dispose();
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return rt;
}

export function makeLights(scene) {
  const key = new T.DirectionalLight('#ffffff', 1.3);
  key.position.set(-3.5, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 18 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.045; key.shadow.radius = 7; key.shadow.intensity = 0.65;
  const rim = new T.DirectionalLight('#dfe8ff', 0.5);
  rim.position.set(4, 3, -4);
  scene.add(key, rim);
  return { key, rim };
}

/* lighting per page light; the stage colour comes from palettes.js */
export const LIGHTS = {
  daylight: { env: { top: '#fbfcff', mid: '#b9c1d6', low: '#6b7594', key: '#ffffff', fill: '#eef3ff', rim: '#ffffff' }, keyLight: '#ffffff', rimLight: '#dfe8ff', exposure: 1.0, shadow: '#1d2b55', sh: 1 },
  blue: { env: { top: '#f4f8ff', mid: '#c2d2ec', low: '#6f87b8', key: '#ffffff', fill: '#cfe0ff', rim: '#e8f0ff' }, keyLight: '#f4f7ff', rimLight: '#9fbcff', exposure: 1.02, shadow: '#16306b', sh: 1.15 },
  forest: { env: { top: '#dfe9e2', mid: '#789387', low: '#1d3129', key: '#fff8ee', fill: '#cfe5da', rim: '#eafff3' }, keyLight: '#fff5e8', rimLight: '#bfe8d2', exposure: 1.0, shadow: '#05100c', sh: 2.6 },
  plum: { env: { top: '#eee2ee', mid: '#90759a', low: '#331f39', key: '#fff3f0', fill: '#e6d3f0', rim: '#ffe6f4' }, keyLight: '#ffeee8', rimLight: '#e8c2ff', exposure: 1.0, shadow: '#12061a', sh: 2.6 },
};
