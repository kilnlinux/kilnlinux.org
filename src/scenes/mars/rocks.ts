import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm, heightAt, mulberry32 } from './noise';

/** Corridor centre line the camera follows; rocks keep clear of it. */
export const corridorX = (z: number) => Math.sin(z * 0.02) * 6;

/** Cheap 3D noise from three 2D projections; good enough for rock surfaces. */
const n3 = (x: number, y: number, z: number, o: number) =>
  (fbm(x, y, o) + fbm(y + 7.1, z, o) + fbm(z - 3.7, x, o)) / 3;

/**
 * A jagged rock: a dense icosphere with layered noise (lumps, then crags), sliced by random planes
 * into fractured faces. Smooth normals on a dense mesh keep edges sharp without visible polygons.
 */
function rockGeometry(seed: number, detail: number) {
  const rand = mulberry32(seed);
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  geo = mergeVertices(geo);
  const p = geo.attributes.position as THREE.BufferAttribute;
  // More, deeper fracture planes give blocky, angular stone instead of rounded pebbles.
  const cuts = Array.from({ length: 11 }, () => {
    const n = new THREE.Vector3(rand() * 2 - 1, rand() * 1.6 - 0.5, rand() * 2 - 1).normalize();
    return { n, d: 0.42 + rand() * 0.38 };
  });
  const flatten = 0.55 + rand() * 0.35;
  const v = new THREE.Vector3();
  const fine = detail >= 6;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let r = 1 + n3(v.x * 1.6 + seed, v.y * 1.6, v.z * 1.6, 3) * 0.4;
    if (fine) {
      // Crags and pitting: only meaningful when there are enough vertices to show them.
      // Ridged noise: sharp creases rather than soft bumps.
      r -= Math.abs(n3(v.x * 4 + seed, v.y * 4, v.z * 4, 3)) * 0.22;
      r += n3(v.x * 9 + seed, v.y * 9, v.z * 9, 3) * 0.07;
      r -= Math.abs(n3(v.x * 22, v.y * 22 + seed, v.z * 22, 2)) * 0.03;
    }
    v.multiplyScalar(r);
    for (const c of cuts) {
      const d = v.dot(c.n);
      // Fractured faces stay slightly rough rather than perfectly planar.
      if (d > c.d)
        v.addScaledVector(c.n, c.d - d + (fine ? n3(v.x * 11, v.y * 11, v.z * 11 + seed, 2) * 0.035 : 0));
    }
    v.y *= flatten;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createRocks(count: number, material: THREE.Material, shadows: boolean, detail: number) {
  const group = new THREE.Group();
  const rand = mulberry32(7);
  const seeds = [11, 29, 53];
  const per = Math.ceil(count / seeds.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3();
  const t = new THREE.Vector3();

  // Hand-placed foreground boulders for the hero composition (x, z, size).
  const hero: [number, number, number][] = [
    [-3.4, -7, 1.1],
    [4.6, -11, 1.9],
    [-8.5, -19, 3.2],
    [9, -26, 2.4],
    [-2.2, -4.5, 0.45],
    [2.1, -5.5, 0.35],
    [-14, -34, 4.5],
    [6.5, -48, 2.8],
    [-5, -70, 3.6],
    [12, -95, 5],
  ];

  // Boulders get the dense mesh; pebbles are a few pixels tall, so a light mesh is enough.
  const BOULDER = 0.35;
  seeds.forEach((seed, vi) => {
    const spots: [number, number, number][] = vi === 0 ? [...hero] : [];
    for (let i = 0; i < per; i++) {
      // Denser near the corridor, thinning outward; power-law sizes (many pebbles, few boulders).
      const z = 20 - Math.pow(rand(), 0.8) * 420;
      const spread = 8 + Math.pow(rand(), 1.6) * 160;
      const x = corridorX(z) + (rand() < 0.5 ? -1 : 1) * (1.6 + rand() * spread);
      const size = Math.min(2.2, 0.05 * Math.pow(rand(), -0.85)) * (1 + Math.abs(x - corridorX(z)) * 0.01);
      spots.push([x, z, size]);
    }
    for (const [geo, list] of [
      [rockGeometry(seed, detail), spots.filter((r) => r[2] >= BOULDER)],
      [rockGeometry(seed, 2), spots.filter((r) => r[2] < BOULDER)],
    ] as const) {
      const mesh = new THREE.InstancedMesh(geo, material, Math.max(1, list.length));
      list.forEach(([x, z, size], k) => {
        e.set(rand() * 0.6 - 0.3, rand() * Math.PI * 2, rand() * 0.6 - 0.3);
        q.setFromEuler(e);
        s.set(size * (0.8 + rand() * 0.6), size * (0.7 + rand() * 0.6), size * (0.8 + rand() * 0.6));
        t.set(x, heightAt(x, z) - size * 0.22, z);
        m.compose(t, q, s);
        mesh.setMatrixAt(k, m);
      });
      mesh.count = list.length;
      mesh.castShadow = shadows;
      mesh.receiveShadow = shadows;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
  });
  return group;
}
