import { modules, profiles } from '../data/modules';

// Local, fixed command table. Input is only ever matched against these keys; nothing is evaluated.
export type TermResult = { out: string[]; clear?: boolean };

const files: Record<string, string[]> = {
  '~': ['Desktop', 'Documents', 'Downloads', 'Music', 'Pictures', 'Projects', 'kiln.toml'],
};

const fetch = [
  '        ██            visitor@kiln',
  '        ██            ------------',
  '        ██   ▄██▀     OS: Kiln Linux (concept preview)',
  '        ██ ▄█▀        Base: Arch Linux, rolling',
  '        ████  ▄▄▄     Desktop: KDE Plasma (Wayland)',
  '        ██ ▀█▄▀▀▀     Boot: Limine',
  '        ██   ▀██▄     Filesystem: Btrfs + snapshots',
  '        ██      ▀     Packages: pacman',
  '                      Shell: kiln-demo-shell',
];

const commands: Record<string, () => TermResult> = {
  help: () => ({
    out: [
      'Available commands (simulated):',
      '  help, clear, fastfetch, ls, pwd, whoami',
      '  kilnctl info | kilnctl module list | kilnctl profile list',
    ],
  }),
  clear: () => ({ out: [], clear: true }),
  fastfetch: () => ({ out: fetch }),
  ls: () => ({ out: [files['~']!.join('  ')] }),
  pwd: () => ({ out: ['/home/visitor'] }),
  whoami: () => ({ out: ['visitor'] }),
  'kilnctl info': () => ({
    out: [
      'kilnctl — concept preview',
      'channel     rolling',
      'profile     balanced',
      'snapshots   enabled (before updates)',
      'note        This is a browser simulation, not a running system.',
    ],
  }),
  'kilnctl module list': () => ({
    out: modules.map((m) => `  ${m.id.padEnd(15)} ${m.summary}`),
  }),
  'kilnctl profile list': () => ({
    out: profiles.map((p) => `  ${(p.id === 'balanced' ? '* ' : '  ') + p.id.padEnd(12)} ${p.intent}`),
  }),
};

export function runCommand(input: string): TermResult {
  const key = input.trim().replace(/\s+/g, ' ');
  if (!key) return { out: [] };
  const cmd = commands[key];
  if (cmd) return cmd();
  return {
    out: [
      `kiln-demo-shell: command not found: ${key.split(' ')[0]}`,
      "Type 'help' for the simulated commands.",
    ],
  };
}

export const commandNames = Object.keys(commands);
