import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: z.enum(['Start here', 'Using Kiln', 'System', 'Help']),
    order: z.number(),
    // verified: instructions that work today (on Arch, or general). proposed: planned Kiln behaviour.
    status: z.enum(['verified', 'proposed', 'mixed']),
  }),
});

export const collections = { docs };
