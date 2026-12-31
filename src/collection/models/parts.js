import * as T from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pad } from '../common.js';

export function extrude(shape, depth, bevel, o = {}) {
  const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: o.bt ?? bevel, bevelSize: bevel,
    bevelOffset: -bevel, bevelSegments: o.bs ?? 6, curveSegments: o.cs ?? 48 });
  g.translate(0, 0, -depth / 2);
  return toCreasedNormals(g, 0.7);
}

/* a soft slab lying flat: width x, depth z, height y from 0 */
export function flat(w, d, h, r, f) {
  const g = pad(w, d, h, r, f, undefined, 96);
  g.rotateX(-Math.PI / 2);
  return g;
}

export const group = (parent, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};

/* clear glass that reads on any stage: faint face, brighter and bluer at the edges */
export function glass(color = '#9dbcff', base = 0.12, edge = 0.62) {
  const m = new T.MeshPhysicalMaterial({ color, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02,
    transparent: true, opacity: base, depthWrite: false, envMapIntensity: 2.4 });
  m.userData.base = base;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.2);
      float glint = smoothstep(0.55, 1.6, dot(outgoingLight, vec3(0.33)));
      gl_FragColor.a = clamp(diffuseColor.a + rim * ${edge.toFixed(2)} + glint * 0.18, 0.0, 0.92);`);
  };
  m.customProgramCacheKey = () => `glass-${edge}`;
  return m;
}
