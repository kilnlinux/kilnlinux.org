import type { ProfileId } from '../../data/modules';

export type AppId = 'files' | 'terminal' | 'settings' | 'control';

export interface Win {
  id: number;
  app: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

export interface Settings {
  theme: 'dark' | 'light';
  accent: string;
  wallpaper: number;
  layout: 'floating' | 'bottom' | 'top';
  profile: ProfileId;
  dnd: boolean;
}

export interface DesktopState {
  wins: Win[];
  nextId: number;
  nextZ: number;
  settings: Settings;
  launcher: boolean;
  tray: null | 'notifications' | 'quick';
}

export const apps: Record<AppId, { title: string; w: number; h: number }> = {
  files: { title: 'Files', w: 620, h: 400 },
  terminal: { title: 'Terminal', w: 600, h: 380 },
  settings: { title: 'System Settings', w: 660, h: 440 },
  control: { title: 'Kiln Control Center', w: 700, h: 460 },
};

export const accents = ['#E76B36', '#C6502E', '#D9A441', '#6FA889', '#6C8EBF', '#B07CC6'];

export const initialState = (): DesktopState => ({
  wins: [],
  nextId: 1,
  nextZ: 1,
  settings: {
    theme: 'dark',
    accent: accents[0]!,
    wallpaper: 0,
    layout: 'floating',
    profile: 'balanced',
    dnd: false,
  },
  launcher: false,
  tray: null,
});

export type Action =
  | { type: 'open'; app: AppId; area: { w: number; h: number } }
  | { type: 'close' | 'focus' | 'minimize' | 'toggleMax'; id: number }
  | { type: 'move'; id: number; x: number; y: number }
  | { type: 'resize'; id: number; w: number; h: number }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'launcher'; open?: boolean }
  | { type: 'tray'; panel: DesktopState['tray'] }
  | { type: 'reset' };

export function reducer(s: DesktopState, a: Action): DesktopState {
  switch (a.type) {
    case 'open': {
      const existing = s.wins.find((w) => w.app === a.app);
      // One window per app keeps the demo legible; reopening focuses and restores it.
      if (existing)
        return reducer(
          {
            ...s,
            wins: s.wins.map((w) => (w.id === existing.id ? { ...w, minimized: false } : w)),
            launcher: false,
          },
          { type: 'focus', id: existing.id },
        );
      const def = apps[a.app];
      const small = a.area.w < 720;
      const n = s.wins.length;
      const w = Math.min(def.w, a.area.w - 24);
      const h = Math.min(def.h, a.area.h - 80);
      const win: Win = {
        id: s.nextId,
        app: a.app,
        w,
        h,
        x: Math.max(12, Math.min(a.area.w - w - 12, (a.area.w - w) / 2 + (n - 1) * 32)),
        y: Math.max(12, Math.min(a.area.h - h - 70, (a.area.h - h) / 2 - 30 + (n - 1) * 28)),
        z: s.nextZ,
        minimized: false,
        maximized: small,
      };
      return {
        ...s,
        wins: [...s.wins, win],
        nextId: s.nextId + 1,
        nextZ: s.nextZ + 1,
        launcher: false,
        tray: null,
      };
    }
    case 'close':
      return { ...s, wins: s.wins.filter((w) => w.id !== a.id) };
    case 'focus':
      return {
        ...s,
        wins: s.wins.map((w) => (w.id === a.id ? { ...w, z: s.nextZ, minimized: false } : w)),
        nextZ: s.nextZ + 1,
      };
    case 'minimize':
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, minimized: true } : w)) };
    case 'toggleMax':
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, maximized: !w.maximized } : w)) };
    case 'move':
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, x: a.x, y: a.y } : w)) };
    case 'resize':
      return {
        ...s,
        wins: s.wins.map((w) => (w.id === a.id ? { ...w, w: Math.max(300, a.w), h: Math.max(200, a.h) } : w)),
      };
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'launcher':
      return { ...s, launcher: a.open ?? !s.launcher, tray: null };
    case 'tray':
      return { ...s, tray: s.tray === a.panel ? null : a.panel, launcher: false };
    case 'reset':
      return initialState();
  }
}
