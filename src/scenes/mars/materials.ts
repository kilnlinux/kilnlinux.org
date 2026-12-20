import * as THREE from 'three';
import { atmosphereGLSL, noiseGLSL } from './glsl';

export interface SharedUniforms {
  uSunDir: { value: THREE.Vector3 };
  uDusk: { value: number };
  uTime: { value: number };
}

/**
 * Standard PBR material (so it receives real shadows and the sun) with Mars-specific
 * albedo, a derivative-based detail normal and the shared atmospheric fog injected.
 */
export function marsMaterial(kind: 'ground' | 'rock', shared: SharedUniforms) {
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKWorld;\nvarying vec3 vKNormal;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        #ifdef USE_INSTANCING
          mat4 kModel = modelMatrix * instanceMatrix;
        #else
          mat4 kModel = modelMatrix;
        #endif
        vKWorld = (kModel * vec4(transformed, 1.0)).xyz;
        vKNormal = normalize(mat3(kModel) * objectNormal);`,
      );

    const albedo =
      kind === 'ground'
        ? /* glsl */ `
        vec2 p = vKWorld.xz;
        float slope = 1.0 - clamp(vKNormal.y, 0.0, 1.0);
        float big = kFbm(p * 0.012);
        float mid = kFbm(p * 0.09 + 3.1);
        float fine = kNoise(p * 2.7);
        // Linear albedos: oxidised dust, darker basaltic sand, pale exposed bedrock.
        vec3 dust = vec3(0.36, 0.17, 0.085);
        vec3 sand = vec3(0.16, 0.085, 0.05);
        vec3 bedrock = vec3(0.30, 0.19, 0.13);
        vec3 c = mix(dust, sand, smoothstep(0.42, 0.68, big + mid * 0.35));
        c = mix(c, bedrock, smoothstep(0.18, 0.5, slope + (mid - 0.5) * 0.3));
        // Horizontal strata on steep faces: the layered sediments of Mount Sharp.
        float strata = sin(vKWorld.y * 0.55 + mid * 3.0) * 0.5 + 0.5;
        c *= mix(1.0, 0.78 + strata * 0.36, smoothstep(0.25, 0.6, slope));
        c *= 0.86 + fine * 0.22;
        diffuseColor.rgb = c;`
        : /* glsl */ `
        float n = kNoise3(vKWorld * 1.7);
        float m = kNoise3(vKWorld * 9.0);
        vec3 c = mix(vec3(0.11, 0.075, 0.06), vec3(0.24, 0.14, 0.09), n);
        // Dust settles on upward faces.
        c = mix(c, vec3(0.34, 0.165, 0.085), smoothstep(0.55, 0.95, vKNormal.y) * 0.75);
        c *= 0.8 + m * 0.35;
        diffuseColor.rgb = c;`;

    const detail =
      kind === 'ground'
        ? 'float kH = kFbm(vKWorld.xz * 1.3) * 0.05 + kNoise(vKWorld.xz * 4.0) * 0.008;'
        : 'float kH = kNoise3(vKWorld * 6.0) * 0.06 + kNoise3(vKWorld * 22.0) * 0.016 + kNoise3(vKWorld * 60.0) * 0.004;';

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vKWorld;\nvarying vec3 vKNormal;\nuniform float uTime;\n${noiseGLSL}\n${atmosphereGLSL}`,
      )
      .replace('#include <color_fragment>', `#include <color_fragment>\n${albedo}`)
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          // Bump from screen-space derivatives of a procedural height; fades with distance to avoid shimmer.
          ${detail}
          float kFade = 1.0 - smoothstep(3.0, 30.0, length(vViewPosition));
          vec3 sp = -vViewPosition;
          vec3 sx = dFdx(sp); vec3 sy = dFdy(sp);
          vec3 r1 = cross(sy, normal); vec3 r2 = cross(normal, sx);
          float det = dot(sx, r1);
          vec3 grad = sign(det) * (dFdx(kH) * r1 + dFdy(kH) * r2);
          normal = normalize(mix(normal, normalize(abs(det) * normal - grad), kFade));
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight = kFog(outgoingLight, vKWorld, cameraPosition);\n#include <opaque_fragment>',
      );
  };
  return mat;
}
