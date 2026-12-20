import { useEffect, useReducer, useRef, useState } from 'react';
import {
  Bell,
  Settings2,
  Search,
  Maximize,
  Minimize,
  RotateCcw,
  FolderClosed,
  SquareTerminal,
  SlidersHorizontal,
  Gauge,
  Moon,
  Sun,
  Wifi,
  Volume2,
  BatteryMedium,
} from 'lucide-react';
import { apps, accents, initialState, reducer, type AppId } from './state';
import { Window } from './Window';
import { Terminal } from './apps/Terminal';
import { Files } from './apps/Files';
import { Settings } from './apps/Settings';
import { Control } from './apps/Control';
import { profiles } from '../../data/modules';
import './desktop.css';

export interface Wallpaper {
  name: string;
  src?: string;
  css?: string;
}

interface Props {
  wallpapers: Wallpaper[];
  /** Apps to open on first view, so the demo never starts empty. */
  autoOpen?: AppId[];
}

const appIcon: Record<AppId, typeof FolderClosed> = {
  files: FolderClosed,
  terminal: SquareTerminal,
  settings: SlidersHorizontal,
  control: Gauge,
};
const order: AppId[] = ['files', 'terminal', 'settings', 'control'];

export default function Desktop({ wallpapers, autoOpen = ['files', 'terminal'] }: Props) {
  const [s, dispatch] = useReducer(reducer, undefined, initialState);
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const launcherBtn = useRef<HTMLButtonElement>(null);
  const [area, setArea] = useState({ w: 960, h: 600 });
  const [now, setNow] = useState<Date | null>(null); // set after mount: server and client clocks differ
  const [query, setQuery] = useState('');
  const [full, setFull] = useState(false);
  const opened = useRef(false);
  const [ready, setReady] = useState(false); // wallpaper loads only once the island is live

  useEffect(() => {
    const el = screen.current!;
    const ro = new ResizeObserver(([e]) => e && setArea({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    setNow(new Date());
    setReady(true);
    const t = setInterval(() => setNow(new Date()), 20_000);
    const onFs = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => (ro.disconnect(), clearInterval(t), document.removeEventListener('fullscreenchange', onFs));
  }, []);

  useEffect(() => {
    if (opened.current || area.w === 960) return;
    opened.current = true;
    (area.w < 720 ? autoOpen.slice(0, 1) : autoOpen).forEach((app) => dispatch({ type: 'open', app, area }));
  }, [area, autoOpen]);

  const toggleFull = async () => {
    const el = root.current!;
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (el.requestFullscreen) await el.requestFullscreen().catch(() => setFull((f) => !f));
    else setFull((f) => !f); // e.g. iOS Safari: fall back to a fixed overlay
  };

  const top = Math.max(0, ...s.wins.filter((w) => !w.minimized).map((w) => w.z));
  const layout = s.settings.layout;
  const panelSpace = {
    top: layout === 'top' ? 44 : 0,
    bottom: layout === 'top' ? 0 : layout === 'bottom' ? 44 : 64,
  };
  const wp = wallpapers[s.settings.wallpaper] ?? wallpapers[0]!;
  const time = now?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) ?? '';

  const clickApp = (app: AppId) => {
    const w = s.wins.find((x) => x.app === app);
    if (w && !w.minimized && w.z === top) dispatch({ type: 'minimize', id: w.id });
    else dispatch({ type: 'open', app, area });
  };

  const results = order.filter((a) => apps[a].title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div
      ref={root}
      className={`kd${full ? ' is-full' : ''}`}
      data-theme={s.settings.theme}
      style={{ ['--kd-accent' as string]: s.settings.accent }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (s.launcher || s.tray)) {
          dispatch(s.launcher ? { type: 'launcher', open: false } : { type: 'tray', panel: null });
          launcherBtn.current?.focus();
        }
      }}
    >
      <div className="kd-toolbar">
        <p className="kd-notice">
          <span className="kd-dot" aria-hidden="true" />
          Interactive concept preview. This runs in your browser; no operating system is running.
        </p>
        <div className="kd-toolbar-actions">
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'reset' });
              (area.w < 720 ? autoOpen.slice(0, 1) : autoOpen).forEach((app) =>
                dispatch({ type: 'open', app, area }),
              );
            }}
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
          <button type="button" onClick={toggleFull} aria-pressed={full}>
            {full ? <Minimize size={14} aria-hidden="true" /> : <Maximize size={14} aria-hidden="true" />}{' '}
            {full ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
      </div>

      <div
        ref={screen}
        className={`kd-screen layout-${layout}`}
        style={!ready ? undefined : wp.src ? { backgroundImage: `url(${wp.src})` } : { background: wp.css }}
        onPointerDown={(e) =>
          e.target === e.currentTarget &&
          (s.launcher || s.tray) &&
          dispatch(s.launcher ? { type: 'launcher', open: false } : { type: 'tray', panel: null })
        }
      >
        {s.wins.map((w) => (
          <Window
            key={w.id}
            win={w}
            title={apps[w.app].title}
            active={w.z === top && !w.minimized}
            area={area}
            panelSpace={panelSpace}
            dispatch={dispatch}
          >
            {w.app === 'terminal' && <Terminal />}
            {w.app === 'files' && <Files />}
            {w.app === 'settings' && (
              <Settings settings={s.settings} wallpapers={wallpapers} dispatch={dispatch} />
            )}
            {w.app === 'control' && <Control settings={s.settings} dispatch={dispatch} />}
          </Window>
        ))}

        {s.launcher && (
          <div className="kd-pop kd-launcher" role="dialog" aria-label="Application launcher">
            <label className="kd-search">
              <Search size={14} aria-hidden="true" />
              <input
                autoFocus
                placeholder="Search applications"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search applications"
                onKeyDown={(e) =>
                  e.key === 'Enter' &&
                  results[0] &&
                  (dispatch({ type: 'open', app: results[0], area }), setQuery(''))
                }
              />
            </label>
            <ul>
              {results.map((a) => {
                const I = appIcon[a];
                return (
                  <li key={a}>
                    <button
                      type="button"
                      onClick={() => (dispatch({ type: 'open', app: a, area }), setQuery(''))}
                    >
                      <I size={18} aria-hidden="true" /> {apps[a].title}
                    </button>
                  </li>
                );
              })}
              {results.length === 0 && <li className="kd-empty">No matching applications</li>}
            </ul>
            <p className="kd-pop-foot">Kiln · concept preview</p>
          </div>
        )}

        {s.tray === 'notifications' && (
          <div className="kd-pop kd-tray-pop" role="dialog" aria-label="Notifications">
            <h3>Notifications</h3>
            {s.settings.dnd ? (
              <p className="kd-empty">Do not disturb is on.</p>
            ) : (
              <ul className="kd-notes">
                <li>
                  <strong>Snapshot created</strong>
                  <span>Before today’s update · simulated</span>
                </li>
                <li>
                  <strong>Profile changed</strong>
                  <span>Now using {profiles.find((p) => p.id === s.settings.profile)?.name}</span>
                </li>
                <li>
                  <strong>Welcome to the preview</strong>
                  <span>Open the launcher to explore the apps.</span>
                </li>
              </ul>
            )}
          </div>
        )}

        {s.tray === 'quick' && (
          <div className="kd-pop kd-tray-pop" role="dialog" aria-label="Quick settings">
            <h3>Quick settings</h3>
            <div className="kd-quick">
              <button
                type="button"
                aria-pressed={s.settings.theme === 'dark'}
                onClick={() =>
                  dispatch({
                    type: 'settings',
                    patch: { theme: s.settings.theme === 'dark' ? 'light' : 'dark' },
                  })
                }
              >
                {s.settings.theme === 'dark' ? (
                  <Moon size={16} aria-hidden="true" />
                ) : (
                  <Sun size={16} aria-hidden="true" />
                )}{' '}
                {s.settings.theme === 'dark' ? 'Dark' : 'Light'}
              </button>
              <button
                type="button"
                aria-pressed={s.settings.dnd}
                onClick={() => dispatch({ type: 'settings', patch: { dnd: !s.settings.dnd } })}
              >
                <Bell size={16} aria-hidden="true" /> Do not disturb
              </button>
            </div>
            <p className="kd-mini-label" id="kd-quick-accent">
              Accent
            </p>
            <div className="kd-swatches" role="radiogroup" aria-labelledby="kd-quick-accent">
              {accents.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={s.settings.accent === c}
                  aria-label={c}
                  style={{ background: c }}
                  onClick={() => dispatch({ type: 'settings', patch: { accent: c } })}
                />
              ))}
            </div>
            <label className="kd-mini-label" htmlFor="kd-quick-profile">
              Performance profile
            </label>
            <select
              id="kd-quick-profile"
              value={s.settings.profile}
              onChange={(e) =>
                dispatch({
                  type: 'settings',
                  patch: { profile: e.target.value as typeof s.settings.profile },
                })
              }
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <nav className="kd-panel" aria-label="Panel">
          <button
            ref={launcherBtn}
            type="button"
            className="kd-launch"
            aria-expanded={s.launcher}
            aria-label="Application launcher"
            onClick={() => dispatch({ type: 'launcher' })}
          >
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path
                fill="currentColor"
                d="M10 8h9v48h-9zM19 29.5 42.5 8H55L27.5 32.5zM27.5 31.5 55 56H42.5L19 34.5z"
              />
              <path fill="var(--kd-accent)" d="M37 32a8 8 0 0 1 16 0z" />
            </svg>
          </button>
          <ul className="kd-tasks">
            {order.map((a) => {
              const I = appIcon[a];
              const w = s.wins.find((x) => x.app === a);
              return (
                <li key={a}>
                  <button
                    type="button"
                    aria-label={apps[a].title}
                    title={apps[a].title}
                    aria-pressed={!!w && !w.minimized && w.z === top}
                    className={w ? 'is-running' : undefined}
                    onClick={() => clickApp(a)}
                  >
                    <I size={18} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="kd-tray">
            <span className="kd-tray-icons" aria-hidden="true">
              <Wifi size={14} />
              <Volume2 size={14} />
              <BatteryMedium size={14} />
            </span>
            <button
              type="button"
              aria-label="Quick settings"
              aria-expanded={s.tray === 'quick'}
              onClick={() => dispatch({ type: 'tray', panel: 'quick' })}
            >
              <Settings2 size={15} />
            </button>
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={s.tray === 'notifications'}
              onClick={() => dispatch({ type: 'tray', panel: 'notifications' })}
            >
              <Bell size={15} />
            </button>
            <time className="kd-clock" dateTime={now?.toISOString()}>
              {time}
            </time>
          </div>
        </nav>
      </div>
    </div>
  );
}
