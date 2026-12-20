import * as THREE from 'three';
import { mulberry32 } from './noise';
import type { SharedUniforms } from './materials';

/** Sparse wind-borne dust in a box that wraps around the camera. Brighter when backlit by the sun. */
export function createDust(count: number, shared: SharedUniforms) {
  const rand = mulberry32(99);
  const box = new THREE.Vector3(60, 10, 80);
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = rand() * box.x;
    pos[i * 3 + 1] = rand() * box.y;
    pos[i * 3 + 2] = rand() * box.z;
    seed[i] = rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      ...shared,
      uBox: { value: box },
      uCam: { value: new THREE.Vector3() },
      uPixel: { value: 1 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform vec3 uBox; uniform vec3 uCam; uniform float uPixel;
      attribute float aSeed;
      varying float vA; varying vec3 vDir;
      void main() {
        vec3 wind = vec3(-1.6, 0.05, 0.4) * (0.6 + aSeed * 0.8);
        vec3 p = position + wind * uTime;
        p.y += sin(uTime * 0.7 + aSeed * 40.0) * 0.25;
        // Wrap into a box centred on the camera.
        p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;
        p.y = uCam.y - 1.5 + mod(p.y - uCam.y + 1.5, uBox.y);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = -mv.z;
        gl_PointSize = clamp((0.9 + aSeed * 1.6) * uPixel * 18.0 / d, 0.0, 6.0 * uPixel);
        vA = smoothstep(0.5, 3.0, d) * (1.0 - smoothstep(18.0, 38.0, d));
        vDir = normalize(p - cameraPosition);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir; uniform float uDusk;
      varying float vA; varying vec3 vDir;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float soft = smoothstep(0.5, 0.0, r);
        float fwd = pow(max(dot(vDir, uSunDir), 0.0), 8.0);
        vec3 col = mix(vec3(0.9, 0.62, 0.42), vec3(0.7, 0.75, 0.9), uDusk) * (0.25 + fwd * 1.6);
        gl_FragColor = vec4(col, soft * vA * 0.5);
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}
