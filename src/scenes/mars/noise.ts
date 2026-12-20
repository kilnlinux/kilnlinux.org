// Small deterministic value noise for CPU-side terrain heights and placement.
export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function noise2(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; // 0..1
}

export function fbm(x: number, y: number, octaves = 5) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * (noise2(x * f, y * f) * 2 - 1);
    f *= 2.03;
    amp *= 0.5;
  }
  return sum; // about -1..1
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Terrain height in metres at world (x, z). The camera journey runs along x≈0 from z=0 to z≈-140.
 * A Mount Sharp-like massif rises to the south (-z) and a crater rim closes the horizon elsewhere.
 */
export function heightAt(x: number, z: number) {
  const r = Math.hypot(x, z + 40);
  // Gentle plain with low swells.
  let h = fbm(x * 0.0035, z * 0.0035, 4) * 9;
  // Metre-scale lumps and ledges, faded out far away where they would alias.
  const near = 1 - smooth(200, 600, r);
  h += fbm(x * 0.06 + 11, z * 0.06 - 7, 4) * 0.9 * near;
  h += Math.max(0, fbm(x * 0.018, z * 0.018 + 40, 3)) * 2.4 * near;
  // Keep the camera corridor walkable.
  const corridor = smooth(6, 40, Math.abs(x - Math.sin(z * 0.02) * 6));
  h *= 0.45 + 0.55 * corridor;
  // The massif: a broad, rounded, layered mound to the south-west, like Mount Sharp seen from the crater floor.
  const mx = (x + 900) * 0.8;
  const mz = z + 3300;
  const md = Math.hypot(mx, mz) / 1700;
  const dome = Math.exp(-md * md * 1.6) * (1 + fbm(x * 0.0009 + 5, z * 0.0009, 3) * 0.35);
  let massif = dome * 620;
  // Terraces: flatten every 38 m a little, the signature of stacked sediment.
  massif -= Math.sin((massif / 38) * Math.PI * 2) * 4 * Math.min(1, dome * 3);
  h += massif;
  // Crater rim on the far horizon: long and low.
  const rim = smooth(2400, 3600, r) * (1 - smooth(3900, 4200, r));
  h += rim * (110 + fbm(x * 0.0012 + 3, z * 0.0012, 3) * 90);
  // A few distant flat-topped buttes.
  const b = fbm(x * 0.0016 - 9, z * 0.0016 + 2, 3);
  h += Math.min(1, smooth(0.25, 0.4, b)) * 45 * smooth(500, 1100, r) * (1 - smooth(2400, 3000, r));
  return h;
}
