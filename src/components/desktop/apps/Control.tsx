import { useState } from 'react';
import { modules, profiles, type ModuleId } from '../../../data/modules';
import type { Action, Settings } from '../state';

interface Props {
  settings: Settings;
  dispatch: (a: Action) => void;
}

const tabs = ['Profiles', 'Modules', 'Snapshots'] as const;
const snapshots = [
  { id: 3, label: 'Before update', when: 'Today, 09:12' },
  { id: 2, label: 'Before installing Gaming module', when: 'Yesterday, 21:40' },
  { id: 1, label: 'Fresh install', when: 'Three days ago' },
];

export function Control({ settings, dispatch }: Props) {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Profiles');
  const [on, setOn] = useState<Set<ModuleId>>(new Set(['bluetooth', 'multimedia', 'flatpak']));
  const [restored, setRestored] = useState<number | null>(null);
  return (
    <div className="kd-control">
      <p className="kd-banner">Planned utility · simulated values</p>
      <div role="tablist" aria-label="Control Center" className="kd-tabs">
        {tabs.map((t) => (
          <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab} className="kd-pane">
        {tab === 'Profiles' && (
          <div className="kd-profiles" role="radiogroup" aria-label="Performance profile">
            {profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={settings.profile === p.id}
                onClick={() => dispatch({ type: 'settings', patch: { profile: p.id } })}
              >
                <strong>{p.name}</strong>
                <span>{p.intent}</span>
                <i style={{ width: `${p.levels.cpu * 100}%` }} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
        {tab === 'Modules' && (
          <ul className="kd-mods">
            {modules.map((m) => (
              <li key={m.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={on.has(m.id)}
                    onChange={() =>
                      setOn((s) => {
                        const n = new Set(s);
                        if (n.has(m.id)) n.delete(m.id);
                        else n.add(m.id);
                        return n;
                      })
                    }
                  />
                  <span>
                    <strong>{m.name}</strong>
                    <small>{m.summary}</small>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {tab === 'Snapshots' && (
          <ol className="kd-snaps">
            {snapshots.map((s) => (
              <li key={s.id} className={restored === s.id ? 'is-restored' : undefined}>
                <span>
                  <strong>
                    #{s.id} {s.label}
                  </strong>
                  <small>{s.when}</small>
                </span>
                <button type="button" onClick={() => setRestored(s.id)}>
                  {restored === s.id ? 'Restored (simulated)' : 'Restore'}
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
