// Shared GLSL: noise and the Martian atmosphere model used by both the sky and the fog,
// so distant terrain dissolves into exactly the sky colour behind it.

export const noiseGLSL = /* glsl */ `
float kHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float kNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(kHash(i), kHash(i + vec2(1, 0)), u.x), mix(kHash(i + vec2(0, 1)), kHash(i + vec2(1, 1)), u.x), u.y);
}
float kFbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * kNoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}
float kHash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float kNoise3(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(kHash3(i), kHash3(i + vec3(1,0,0)), f.x), mix(kHash3(i + vec3(0,1,0)), kHash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(kHash3(i + vec3(0,0,1)), kHash3(i + vec3(1,0,1)), f.x), mix(kHash3(i + vec3(0,1,1)), kHash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

export const atmosphereGLSL = /* glsl */ `
uniform vec3 uSunDir;
uniform float uDusk;

// Daytime Mars: butterscotch haze, brighter toward the horizon. At sunset the sky darkens
// and fine dust scatters blue light forward around the sun, as seen from Gale Crater.
vec3 kSky(vec3 dir) {
  float e = clamp(dir.y, 0.0, 1.0);
  float mu = max(dot(dir, uSunDir), 0.0);

  vec3 dayHorizon = vec3(0.66, 0.44, 0.30);
  vec3 dayZenith = vec3(0.27, 0.17, 0.12);
  vec3 duskHorizon = vec3(0.34, 0.19, 0.12);
  vec3 duskZenith = vec3(0.035, 0.03, 0.04);

  vec3 horizon = mix(dayHorizon, duskHorizon, uDusk);
  vec3 zenith = mix(dayZenith, duskZenith, uDusk);
  vec3 col = mix(horizon, zenith, pow(e, 0.42));

  // Forward scattering: warm and broad by day, a cool blue halo at dusk.
  vec3 glowDay = vec3(1.0, 0.82, 0.62) * (pow(mu, 8.0) * 0.32 + pow(mu, 64.0) * 0.6);
  vec3 glowDusk = vec3(0.42, 0.62, 0.95) * (pow(mu, 10.0) * 0.9 + pow(mu, 90.0) * 1.6);
  col += mix(glowDay, glowDusk, uDusk);

  // Sun disc: about two thirds of its apparent size from Earth.
  float disc = smoothstep(0.99990, 0.99996, mu);
  col += disc * mix(vec3(9.0, 8.2, 7.0), vec3(5.0, 6.0, 7.5), uDusk);

  // A dim band just below the horizon line keeps the ground edge from glowing.
  col *= mix(1.0, 0.82, smoothstep(0.0, -0.04, dir.y));
  return col;
}

vec3 kFog(vec3 col, vec3 worldPos, vec3 camPos) {
  vec3 d = worldPos - camPos;
  float dist = length(d);
  vec3 dir = d / dist;
  // Exponential haze that thins with altitude.
  float density = 0.00034 * exp(-max(worldPos.y, 0.0) * 0.0012);
  float f = 1.0 - exp(-dist * density);
  vec3 sky = kSky(normalize(vec3(dir.x, max(dir.y, 0.01), dir.z)));
  return mix(col, sky, clamp(f, 0.0, 1.0));
}
`;
