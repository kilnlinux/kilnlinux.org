import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RotateCcw, Check, Copy } from 'lucide-react';
import {
  modules,
  presets,
  profiles,
  resolveModules,
  type ModuleId,
  type ProfileId,
} from '../../data/modules';
import { kilnToml } from '../../lib/toml';
import './builder.css';

const layers = [
  { id: 'apps', name: 'Applications' },
  { id: 'services', name: 'Services' },
  { id: 'hardware', name: 'Hardware' },
] as const;

export default function Builder() {
  const [preset, setPreset] = useState<string | null>('everyday');
  const [picked, setPicked] = useState<Set<ModuleId>>(() => new Set(presets[1]!.modules));
  const [profile, setProfile] = useState<ProfileId>('balanced');
  const [copied, setCopied] = useState(false);
  const { all, implied } = useMemo(() => resolveModules(picked), [picked]);
  const toml = useMemo(() => kilnToml(all, profile), [all, profile]);

  // Highlight lines that changed since the previous configuration.
  const prev = useRef(toml.split('\n'));
  const [changed, setChanged] = useState<Set<number>>(new Set());
  useEffect(() => {
    const now = toml.split('\n');
    const diff = new Set(now.flatMap((l, i) => (l !== prev.current[i] ? [i] : [])));
    prev.current = now;
    setChanged(diff);
    const t = setTimeout(() => setChanged(new Set()), 1400);
    return () => clearTimeout(t);
  }, [toml]);

  const toggle = (id: ModuleId) => {
    setPreset(null);
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };
  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id)!;
    setPreset(id);
    setPicked(new Set(p.modules));
    setProfile(p.profile);
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toml], { type: 'application/toml' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'kiln.toml' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const copy = async () => {
    await navigator.clipboard?.writeText(toml).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const notes = [...implied.entries()].map(
    ([dep, by]) => modules.find((m) => m.id === by)?.why ?? `${by} requires ${dep}.`,
  );

  return (
    <div className="kb">
      <div className="kb-controls">
        <fieldset>
          <legend className="kb-legend">Start from</legend>
          <div className="kb-presets">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={preset === p.id}
                onClick={() => applyPreset(p.id)}
              >
                <strong>{p.name}</strong>
                <span>{p.note}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="kb-legend">Modules</legend>
          <ul className="kb-mods">
            {modules.map((m) => {
              const isImplied = implied.has(m.id);
              return (
                <li key={m.id}>
                  <label className={isImplied ? 'is-implied' : undefined}>
                    <input
                      type="checkbox"
                      checked={all.has(m.id)}
                      onChange={() => (isImplied ? undefined : toggle(m.id))}
                      disabled={isImplied}
                    />
                    <span className="kb-box" aria-hidden="true">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span className="kb-mod-text">
                      <span className="kb-mod-name">{m.name}</span>
                      <span className="kb-mod-sum">
                        {isImplied
                          ? `Required by ${modules.find((x) => x.id === implied.get(m.id))?.name}`
                          : m.summary}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <fieldset>
          <legend className="kb-legend">Performance profile</legend>
          <div className="kb-seg" role="radiogroup" aria-label="Performance profile">
            {profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={profile === p.id}
                onClick={() => setProfile(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="kb-visual" aria-label="Your system composition">
        <div className="kb-stack">
          {layers.map((layer) => {
            const items = modules.filter((m) => m.layer === layer.id && all.has(m.id));
            return (
              <div key={layer.id} className="kb-layer">
                <span className="kb-layer-name">{layer.name}</span>
                <ul aria-live="polite">
                  {items.length === 0 && <li className="kb-empty">Nothing added</li>}
                  {items.map((m) => (
                    <li key={m.id} className={implied.has(m.id) ? 'kb-chip is-implied' : 'kb-chip'}>
                      {m.name}
                      <small>{m.examples.join(' · ')}</small>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <div className="kb-layer kb-base">
            <span className="kb-layer-name">Always included</span>
            <ul>
              {['KDE Plasma · Wayland', 'Btrfs · snapshots', 'Limine', 'Arch Linux base'].map((b) => (
                <li key={b} className="kb-chip is-base">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="kb-deps" aria-live="polite">
          {notes.length ? (
            notes.map((n) => <p key={n}>{n}</p>)
          ) : (
            <p>No extra dependencies for this selection.</p>
          )}
        </div>
      </div>

      <div className="kb-config">
        <div className="kb-config-head">
          <span className="kb-legend">kiln.toml</span>
          <span className="kb-tag">Preview format</span>
        </div>
        <pre aria-label="Generated configuration preview">
          <code>
            {toml.split('\n').map((l, i) => (
              <span
                key={i}
                className={`${changed.has(i) ? 'is-changed ' : ''}${l.startsWith('#') ? 'c ' : l.startsWith('[') ? 'h ' : ''}`}
              >
                {l || ' '}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
        <div className="kb-actions">
          <button type="button" className="kb-btn kb-primary" onClick={download}>
            <Download size={14} aria-hidden="true" /> Download kiln.toml
          </button>
          <button type="button" className="kb-btn" onClick={copy} aria-live="polite">
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{' '}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" className="kb-btn" onClick={() => applyPreset('everyday')}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>
        <p className="kb-fine">
          The configuration format is not final. Module contents are examples, not final package lists.
        </p>
      </div>
    </div>
  );
}
