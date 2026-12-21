// Central project configuration. Empty strings mean "not configured": the site hides or labels them.
export const site = {
  name: 'Kiln Linux',
  shortName: 'Kiln',
  tagline: 'Forged for freedom.',
  /** Home page <title>: what people search for, not the slogan. */
  homeTitle: 'Kiln Linux — Arch-based Linux distribution with KDE Plasma',
  description:
    'Kiln Linux is a lightweight, modular Arch-based distribution in development for 2027: KDE Plasma on Wayland, Btrfs snapshots, Limine and hardware-aware profiles.',
  status: 'In development',
  targetYear: 2027,
  /** First public build. Drives the home page countdown. */
  releaseDate: '2027-01-02T00:00:00Z',
  links: {
    github: 'https://github.com/kilnlinux',
    discussions: '',
    issues: '',
    discord: '',
    matrix: '',
    mastodon: '',
    contributing: '',
  },
  docsBase: '/docs',
};

export const nav = [
  { href: '/#overview', label: 'Overview' },
  { href: '/features', label: 'Features' },
  { href: '/desktop', label: 'Desktop' },
  { href: '/docs', label: 'Documentation' },
  { href: '/download', label: 'Download' },
] as const;

export type LinkKey = keyof typeof site.links;
export const configuredLinks = (Object.entries(site.links) as [LinkKey, string][]).filter(([, url]) => url);
