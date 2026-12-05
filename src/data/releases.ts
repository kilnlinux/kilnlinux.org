// Kiln Linux releases, read from GitHub when the site builds. No releases, no build: a deploy never
// ships a download link that is missing or wrong. Fetched once per build; every page imports this.
// Unauthenticated calls get 60 an hour per IP, and build machines share IPs: set GITHUB_TOKEN.
import { repo } from './kiln';

export type Release = {
  tag_name: string;
  name: string;
  published_at: string;
  draft: boolean;
  prerelease: boolean;
  html_url: string;
  /** Markdown, as written. */
  body: string;
  /** GitHub's sanitized rendering of body. */
  body_html: string;
  assets: { name: string; size: number; browser_download_url: string }[];
};

const token = process.env.GITHUB_TOKEN;
const res = await fetch(`https://api.github.com/repos/${new URL(repo).pathname.slice(1)}/releases?per_page=50`, {
  // "full" returns body_html next to body.
  headers: { Accept: 'application/vnd.github.full+json', ...(token && { Authorization: `Bearer ${token}` }) },
});
if (!res.ok) {
  const left = res.headers.get('x-ratelimit-remaining');
  throw new Error(`GitHub releases: HTTP ${res.status}${left === '0' ? ' (rate limited; set GITHUB_TOKEN)' : ''}: ${await res.text()}`);
}

/** Published releases, newest first. */
export const releases: Release[] = ((await res.json()) as Release[]).filter((r) => !r.draft);

const fail = (message: string): never => { throw new Error(message); };

/** What /releases/latest returns: the newest one that isn't a prerelease. */
export const latest = releases.find((r) => !r.prerelease) ?? fail('GitHub releases: no published release');

const asset = (suffix: string) => latest.assets.find((a) => a.name.endsWith(suffix)) ?? fail(`${latest.tag_name}: release has no ${suffix}`);
export const isoAsset = asset('.iso');
export const sumAsset = asset('.iso.sha256');

export const sha256 = (await (await fetch(sumAsset.browser_download_url)).text()).split(/\s/)[0];
if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error(`${latest.tag_name}: bad checksum file`);

/** "2026-12-05". */
export const day = (r: Release) => r.published_at.slice(0, 10);
