import { getCollection } from 'astro:content';

export const sections = ['Start here', 'Using Kiln', 'System', 'Help'] as const;

export async function sortedDocs() {
  return (await getCollection('docs')).sort((a, b) => a.data.order - b.data.order);
}
