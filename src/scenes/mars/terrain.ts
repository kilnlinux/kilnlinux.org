import * as THREE from 'three';
import { heightAt } from './noise';

export const TERRAIN_HALF = 4200;
const CENTER_Z = -60;

/**
 * A square grid whose vertices are packed densely around the camera corridor and spread out
 * toward the horizon (cubic warp), displaced once on the CPU so normals and shadows are exact.
 */
export function createTerrainGeometry(segments: number) {
  const n = segments + 1;
  const pos = new Float32Array(n * n * 3);
  const warp = (u: number) => TERRAIN_HALF * (0.03 * u + 0.97 * u * u * u);
  for (let j = 0; j < n; j++) {
    const z = warp((j / segments) * 2 - 1) + CENTER_Z;
    for (let i = 0; i < n; i++) {
      const x = warp((i / segments) * 2 - 1);
      const k = (j * n + i) * 3;
      pos[k] = x;
      pos[k + 1] = heightAt(x, z);
      pos[k + 2] = z;
    }
  }
  const index: number[] = [];
  for (let j = 0; j < segments; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * n + i;
      const b = a + 1;
      const c = a + n;
      const d = c + 1;
      index.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}
