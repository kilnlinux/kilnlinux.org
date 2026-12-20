export type Tier = 'high' | 'medium' | 'low';

export interface QualitySettings {
  tier: Tier;
  dprCap: number;
  segments: number;
  shadowSize: number; // 0 disables shadows
  rocks: number;
  dust: number;
  rockDetail: number; // icosphere subdivisions for boulders
}

const table: Record<Tier, Omit<QualitySettings, 'tier'>> = {
  high: { dprCap: 1.75, segments: 360, shadowSize: 2048, rocks: 2600, dust: 1600, rockDetail: 14 },
  medium: { dprCap: 1.25, segments: 240, shadowSize: 1024, rocks: 1400, dust: 800, rockDetail: 9 },
  low: { dprCap: 1, segments: 150, shadowSize: 0, rocks: 600, dust: 300, rockDetail: 6 },
};

/** Returns null when the device should get the static photographic fallback instead. */
export function detectQuality(): QualitySettings | null {
  const params = new URLSearchParams(location.search);
  const forced = params.get('quality') as Tier | null;
  if (params.get('webgl') === '0') return null;

  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return null;
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(
    dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
  ).toLowerCase();
  gl.getExtension('WEBGL_lose_context')?.loseContext();

  if (forced && forced in table) return { tier: forced, ...table[forced] };
  // Software rasterisers cannot hold a frame rate: show the photograph.
  if (/swiftshader|llvmpipe|softpipe|software/.test(gpu)) return null;

  const coarse = matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  let tier: Tier = 'high';
  if (coarse || memory <= 4 || cores <= 4) tier = 'low';
  else if (/intel|mali|adreno|powervr|uhd|iris/.test(gpu) || cores < 8) tier = 'medium';
  return { tier, ...table[tier] };
}
