// Illustrative module catalogue for the "Build your Kiln" preview. Names and dependencies describe
// the planned design; package lists are examples of what each module would pull in, not final.
export type ModuleId =
  | 'gaming'
  | 'development'
  | 'bluetooth'
  | 'printing'
  | 'virtualization'
  | 'containers'
  | 'flatpak'
  | 'multimedia'
  | 'office'
  | 'accessibility'
  | 'laptop';

export interface KilnModule {
  id: ModuleId;
  name: string;
  layer: 'hardware' | 'services' | 'apps';
  summary: string;
  examples: string[];
  requires?: ModuleId[];
  why?: string;
}

export const modules: KilnModule[] = [
  {
    id: 'laptop',
    name: 'Laptop support',
    layer: 'hardware',
    summary: 'Battery-aware power management, lid and backlight handling.',
    examples: ['power-profiles-daemon', 'brightnessctl'],
  },
  {
    id: 'bluetooth',
    name: 'Bluetooth',
    layer: 'hardware',
    summary: 'Bluetooth stack with Plasma integration.',
    examples: ['bluez', 'bluedevil'],
  },
  {
    id: 'printing',
    name: 'Printing',
    layer: 'services',
    summary: 'CUPS with driverless IPP printing and scanner support.',
    examples: ['cups', 'print-manager'],
  },
  {
    id: 'multimedia',
    name: 'Multimedia',
    layer: 'services',
    summary: 'Codecs, PipeWire extras and hardware video decoding.',
    examples: ['gst-plugins-good', 'ffmpeg'],
  },
  {
    id: 'containers',
    name: 'Containers',
    layer: 'services',
    summary: 'Rootless containers for development and isolated tools.',
    examples: ['podman', 'distrobox'],
  },
  {
    id: 'virtualization',
    name: 'Virtualization',
    layer: 'services',
    summary: 'KVM virtual machines with a graphical manager.',
    examples: ['qemu-desktop', 'virt-manager'],
  },
  {
    id: 'flatpak',
    name: 'Flatpak',
    layer: 'apps',
    summary: 'Sandboxed applications from Flathub, managed in Discover.',
    examples: ['flatpak', 'discover'],
  },
  {
    id: 'development',
    name: 'Development',
    layer: 'apps',
    summary: 'Compilers, build tools and version control.',
    examples: ['base-devel', 'git'],
    requires: ['containers'],
    why: 'Development pulls in Containers so toolchains can run isolated from the host.',
  },
  {
    id: 'gaming',
    name: 'Gaming',
    layer: 'apps',
    summary: 'Steam, 32-bit graphics libraries and a game-mode profile.',
    examples: ['steam', 'gamemode', 'mangohud'],
    requires: ['multimedia'],
    why: 'Gaming needs Multimedia for audio and video codecs used by games and launchers.',
  },
  {
    id: 'office',
    name: 'Office',
    layer: 'apps',
    summary: 'Office suite, PDF tools and document fonts.',
    examples: ['libreoffice-fresh', 'okular'],
    requires: ['printing'],
    why: 'Office adds Printing so documents can go straight to paper.',
  },
  {
    id: 'accessibility',
    name: 'Accessibility',
    layer: 'apps',
    summary: 'Screen reader, magnifier and on-screen keyboard.',
    examples: ['orca', 'kmag'],
  },
];

export const presets: { id: string; name: string; note: string; modules: ModuleId[]; profile: ProfileId }[] =
  [
    {
      id: 'minimal',
      name: 'Minimal',
      note: 'Plasma, a terminal and nothing else.',
      modules: [],
      profile: 'balanced',
    },
    {
      id: 'everyday',
      name: 'Everyday',
      note: 'Common hardware and media for a daily desktop.',
      modules: ['bluetooth', 'printing', 'multimedia', 'flatpak', 'office'],
      profile: 'balanced',
    },
    {
      id: 'gaming',
      name: 'Gaming',
      note: 'Steam, codecs and a gaming profile.',
      modules: ['gaming', 'multimedia', 'bluetooth', 'flatpak'],
      profile: 'gaming',
    },
    {
      id: 'developer',
      name: 'Developer',
      note: 'Toolchains, containers and VMs.',
      modules: ['development', 'containers', 'virtualization', 'flatpak'],
      profile: 'performance',
    },
    {
      id: 'creator',
      name: 'Creator',
      note: 'Media codecs and room for creative apps.',
      modules: ['multimedia', 'flatpak', 'bluetooth', 'printing'],
      profile: 'performance',
    },
  ];

export type ProfileId = 'powersave' | 'balanced' | 'performance' | 'gaming' | 'custom';

export interface Profile {
  id: ProfileId;
  name: string;
  intent: string;
  behaviour: string[];
  // Relative visual levels (0–1) for the illustration only. Not measurements.
  levels: { cpu: number; gpu: number; fans: number; services: number };
}

export const profiles: Profile[] = [
  {
    id: 'powersave',
    name: 'Power Saver',
    intent: 'Longest battery life, quiet fans.',
    behaviour: [
      'CPU energy preference set to power',
      'Background services trimmed to essentials',
      'Lower screen refresh rate on battery',
    ],
    levels: { cpu: 0.28, gpu: 0.22, fans: 0.15, services: 0.3 },
  },
  {
    id: 'balanced',
    name: 'Balanced',
    intent: 'The default. Responsive, efficient at idle.',
    behaviour: ['Kernel default CPU governor behaviour', 'ZRAM swap sized to memory', 'Normal service set'],
    levels: { cpu: 0.55, gpu: 0.5, fans: 0.4, services: 0.5 },
  },
  {
    id: 'performance',
    name: 'Performance',
    intent: 'Sustained throughput for builds and renders.',
    behaviour: [
      'CPU energy preference set to performance',
      'Higher power limits where firmware allows',
      'I/O scheduler tuned for throughput',
    ],
    levels: { cpu: 0.9, gpu: 0.75, fans: 0.75, services: 0.5 },
  },
  {
    id: 'gaming',
    name: 'Gaming',
    intent: 'Low latency while a game is running.',
    behaviour: [
      'GameMode requests applied automatically',
      'Background indexing paused during play',
      'GPU set to its high-performance state',
    ],
    levels: { cpu: 0.85, gpu: 0.95, fans: 0.7, services: 0.25 },
  },
  {
    id: 'custom',
    name: 'Custom',
    intent: 'Your own values, stored in kiln.toml.',
    behaviour: [
      'Every setting visible and editable',
      'Changes are reversible',
      'Exportable with your configuration',
    ],
    levels: { cpu: 0.6, gpu: 0.6, fans: 0.5, services: 0.45 },
  },
];

/** Selected modules plus everything they require, transitively. */
export function resolveModules(selected: Iterable<ModuleId>): {
  all: Set<ModuleId>;
  implied: Map<ModuleId, ModuleId>;
} {
  const all = new Set<ModuleId>();
  const implied = new Map<ModuleId, ModuleId>();
  const visit = (id: ModuleId, by?: ModuleId) => {
    if (all.has(id)) return;
    all.add(id);
    if (by) implied.set(id, by);
    for (const dep of modules.find((m) => m.id === id)?.requires ?? []) visit(dep, id);
  };
  for (const id of selected) visit(id);
  // A module the user picked directly is not "implied", even if something also requires it.
  for (const id of selected) implied.delete(id);
  return { all, implied };
}
