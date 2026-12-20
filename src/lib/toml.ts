import { modules, type ModuleId, type ProfileId } from '../data/modules';

export function kilnToml(selected: Set<ModuleId>, profile: ProfileId): string {
  const lines = [
    '# kiln.toml — PREVIEW FORMAT',
    '# The Kiln configuration specification is not final. This file is illustrative.',
    '',
    '[system]',
    'distribution = "kiln"',
    'desktop = "plasma"',
    'session = "wayland"',
    'bootloader = "limine"',
    'filesystem = "btrfs"',
    '',
    '[modules]',
    ...modules.map((m) => `${m.id.padEnd(14)} = ${selected.has(m.id)}`),
    '',
    '[performance]',
    `profile = "${profile}"`,
    '',
    '[snapshots]',
    'enabled = true',
    'before_updates = true',
    '',
  ];
  return lines.join('\n');
}
