import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import './recovery.css';

const steps = [
  {
    key: 'working',
    label: 'Working system',
    title: 'Everything works.',
    body: 'Your desktop, settings and apps as you left them.',
    state: 'ok',
    snaps: 0,
  },
  {
    key: 'snapshot',
    label: 'Snapshot',
    title: 'A snapshot is taken.',
    body: 'Before the update, Btrfs records the system subvolume. It takes seconds and only stores what later changes.',
    state: 'ok',
    snaps: 1,
  },
  {
    key: 'update',
    label: 'Update',
    title: 'pacman updates the system.',
    body: 'Packages are upgraded as usual. Your personal files live in a separate subvolume and are not part of the rollback.',
    state: 'updating',
    snaps: 1,
  },
  {
    key: 'issue',
    label: 'Problem',
    title: 'Something breaks.',
    body: 'A driver regression, a bad config, a package that misbehaves. It happens on any rolling release.',
    state: 'broken',
    snaps: 1,
  },
  {
    key: 'recover',
    label: 'Recover',
    title: 'Pick the snapshot.',
    body: 'From the Control Center, or from the Limine boot menu if the desktop will not start.',
    state: 'recovering',
    snaps: 1,
  },
  {
    key: 'restored',
    label: 'Restored',
    title: 'Back to the working state.',
    body: 'The system returns to the snapshot. Your documents stay exactly as they are now.',
    state: 'ok',
    snaps: 1,
  },
] as const;

export default function Recovery() {
  const [i, setI] = useState(0);
  const s = steps[i]!;
  return (
    <div className="kr">
      <div className="kr-preview" data-state={s.state} aria-hidden="true">
        <div className="kr-screen">
          <div className="kr-wall" />
          <div className="kr-win">
            <div className="kr-bar">
              <i />
              <i />
              <i />
            </div>
            <div className="kr-lines">
              <b />
              <b />
              <b />
              <b />
            </div>
          </div>
          {s.state === 'updating' && <div className="kr-toast">Upgrading packages…</div>}
          {s.state === 'broken' && <div className="kr-glitch">Display driver failed to start</div>}
          {s.state === 'recovering' && (
            <div className="kr-boot">
              <p>Limine</p>
              <ol>
                <li>Kiln Linux</li>
                <li className="sel">Snapshot · before update</li>
                <li>Snapshot · fresh install</li>
              </ol>
            </div>
          )}
          <div className="kr-panel" />
        </div>
        <div className="kr-layers">
          <span className={i >= 1 ? 'on' : ''}>System snapshot</span>
          <span className="keep">Home · personal files</span>
        </div>
      </div>

      <div className="kr-copy">
        <p className="kr-step">
          Step {i + 1} of {steps.length}
        </p>
        <h3 className="kr-title" aria-live="polite">
          {s.title}
        </h3>
        <p className="kr-body">{s.body}</p>

        <div className="kr-timeline">
          <label htmlFor="kr-range" className="sr-only">
            Recovery timeline
          </label>
          <input
            id="kr-range"
            type="range"
            min={0}
            max={steps.length - 1}
            step={1}
            value={i}
            onChange={(e) => setI(Number(e.target.value))}
            aria-valuetext={`${s.label}: ${s.title}`}
            style={{ ['--p' as string]: i / (steps.length - 1) }}
          />
          <ol className="kr-marks">
            {steps.map((st, n) => (
              <li key={st.key}>
                <button
                  type="button"
                  aria-current={n === i ? 'step' : undefined}
                  className={n <= i ? 'past' : undefined}
                  onClick={() => setI(n)}
                >
                  <span className="dot" aria-hidden="true" />
                  {st.label}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="kr-nav">
          <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" /> Back
          </button>
          <button
            type="button"
            onClick={() => setI(Math.min(steps.length - 1, i + 1))}
            disabled={i === steps.length - 1}
          >
            Forward <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
