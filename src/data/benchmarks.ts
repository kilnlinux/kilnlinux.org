import { z } from 'astro/zod';
import raw from './benchmarks.json';

// Real measurements only. Each run must name its hardware, kernel and the exact command used.
const run = z.object({
  id: z.string(),
  date: z.string(),
  hardware: z.string(),
  kernel: z.string(),
  profile: z.string(),
  test: z.string(),
  command: z.string(),
  unit: z.string(),
  value: z.number(),
  lowerIsBetter: z.boolean(),
});

export const benchmarks = z.object({ methodologyVersion: z.string(), runs: z.array(run) }).parse(raw);
