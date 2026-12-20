import { useState } from 'react';
import { accents, type Action, type Settings as S } from '../state';

interface Props {
  settings: S;
  wallpapers: { name: string; src?: string; css?: string }[];
  dispatch: (a: Action) => void;
}

const pages = ['Appearance', 'Wallpaper', 'Layout', 'About'] as const;

export function Settings({ settings, wallpapers, dispatch }: Props) {
  const [page, setPage] = useState<(typeof pages)[number]>('Appearance');
  const set = (patch: Partial<S>) => dispatch({ type: 'settings', patch });
  return (
    <div className="kd-settings">
      <div role="tablist" aria-label="Settings sections" aria-orientation="vertical" className="kd-side">
        {pages.map((p) => (
          <button key={p} role="tab" type="button" aria-selected={page === p} onClick={() => setPage(p)}>
            {p}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={page} className="kd-pane">
        {page === 'Appearance' && (
          <>
            <h3>Theme</h3>
            <div className="kd-seg" role="radiogroup" aria-label="Theme">
              {(['dark', 'light'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={settings.theme === t}
                  onClick={() => set({ theme: t })}
                >
                  {t === 'dark' ? 'Basalt (dark)' : 'Dust (light)'}
                </button>
              ))}
            </div>
            <h3>Accent colour</h3>
            <div className="kd-swatches" role="radiogroup" aria-label="Accent colour">
              {accents.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={settings.accent === c}
                  aria-label={c}
                  style={{ background: c }}
                  onClick={() => set({ accent: c })}
                />
              ))}
            </div>
          </>
        )}
        {page === 'Wallpaper' && (
          <>
            <h3>Wallpaper</h3>
            <div className="kd-walls" role="radiogroup" aria-label="Wallpaper">
              {wallpapers.map((w, i) => (
                <button
                  key={w.name}
                  type="button"
                  role="radio"
                  aria-checked={settings.wallpaper === i}
                  onClick={() => set({ wallpaper: i })}
                >
                  <span style={w.src ? { backgroundImage: `url(${w.src})` } : { background: w.css }} />
                  {w.name}
                </button>
              ))}
            </div>
          </>
        )}
        {page === 'Layout' && (
          <>
            <h3>Panel layout</h3>
            <div className="kd-seg" role="radiogroup" aria-label="Panel layout">
              {(
                [
                  ['floating', 'Floating dock'],
                  ['bottom', 'Bottom bar'],
                  ['top', 'Top bar'],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={settings.layout === v}
                  onClick={() => set({ layout: v })}
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        )}
        {page === 'About' && (
          <dl className="kd-about">
            <dt>Operating system</dt>
            <dd>Kiln Linux concept preview</dd>
            <dt>Base</dt>
            <dd>Arch Linux (rolling)</dd>
            <dt>Desktop</dt>
            <dd>KDE Plasma on Wayland</dd>
            <dt>Status</dt>
            <dd>In development. This window is a browser simulation.</dd>
          </dl>
        )}
      </div>
    </div>
  );
}
