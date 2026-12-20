import { z } from 'astro/zod';
import raw from './release.json';

// To publish a release: fill `current` in release.json and move the old one into `previous`.
const releaseSchema = z.object({
  version: z.string(),
  codename: z.string().optional(),
  date: z.string(),
  channel: z.enum(['alpha', 'beta', 'stable']),
  isoUrl: z.url(),
  isoSize: z.string(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  signatureUrl: z.url(),
  notes: z.string(),
});

const schema = z.object({
  status: z.enum(['in-development', 'alpha', 'beta', 'stable']),
  statusLabel: z.string(),
  targetWindow: z.string(),
  current: releaseSchema.nullable(),
  previous: z.array(releaseSchema),
  mirrors: z.array(z.object({ name: z.string(), region: z.string(), url: z.url() })),
  signingKey: z.object({ fingerprint: z.string(), url: z.string() }),
  requirements: z.object({
    minimum: z.array(z.tuple([z.string(), z.string()])),
    recommended: z.array(z.tuple([z.string(), z.string()])),
  }),
});

export const release = schema.parse(raw);
export type Release = z.infer<typeof releaseSchema>;
