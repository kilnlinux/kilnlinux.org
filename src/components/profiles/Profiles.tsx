import { useState } from 'react';
import { profiles, type ProfileId } from '../../data/modules';
import './profiles.css';

// Abstract hardware drawing. Levels are relative illustration values from data/modules.ts, not measurements.
export default function Profiles() {
  const [id, setId] = useState<ProfileId>('balanced');
  const p = profiles.find((x) => x.id === id)!;
  const cores = 16;
  const lit = Math.round(p.levels.cpu * cores);
  const services = 12;
  const on = Math.round(p.levels.services * services);

  return (
    <div
      className="kp"
      style={{
        ['--cpu' as string]: p.levels.cpu,
        ['--gpu' as string]: p.levels.gpu,
        ['--fan' as string]: p.levels.fans,
      }}
    >
      <div role="tablist" aria-label="Performance profiles" className="kp-tabs">
        {profiles.map((x) => (
          <button
            key={x.id}
            id={`kp-tab-${x.id}`}
            role="tab"
            type="button"
            aria-selected={id === x.id}
            aria-controls="kp-panel"
            tabIndex={id === x.id ? 0 : -1}
            onClick={() => setId(x.id)}
            onKeyDown={(e) => {
              const i = profiles.findIndex((q) => q.id === id);
              const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!d) return;
              const next = profiles[(i + d + profiles.length) % profiles.length]!;
              setId(next.id);
              (
                e.currentTarget.parentElement?.querySelector(`#kp-tab-${next.id}`) as HTMLElement | null
              )?.focus();
            }}
          >
            {x.name}
          </button>
        ))}
      </div>

      <div id="kp-panel" role="tabpanel" aria-labelledby={`kp-tab-${id}`} className="kp-body">
        <svg
          viewBox="0 0 520 300"
          className="kp-viz"
          role="img"
          aria-label={`Illustration of the ${p.name} profile`}
        >
          <g transform="translate(20 30)">
            <text className="kp-t" x="0" y="-10">
              CPU
            </text>
            {Array.from({ length: cores }, (_, i) => (
              <rect
                key={i}
                x={(i % 4) * 46}
                y={Math.floor(i / 4) * 46}
                width="40"
                height="40"
                className="kp-core"
                style={{ opacity: i < lit ? 1 : 0.14, transitionDelay: `${i * 18}ms` }}
              />
            ))}
          </g>
          <g transform="translate(240 30)">
            <text className="kp-t" x="0" y="-10">
              GPU
            </text>
            <rect x="0" y="0" width="120" height="178" className="kp-frame" />
            <rect
              x="0"
              y={178 - 178 * p.levels.gpu}
              width="120"
              height={178 * p.levels.gpu}
              className="kp-fill"
            />
          </g>
          <g transform="translate(430 90)">
            <text className="kp-t" x="-40" y="-70">
              Fans
            </text>
            <circle r="44" className="kp-frame" />
            <g className="kp-fan">
              {[0, 90, 180, 270].map((a) => (
                <path
                  key={a}
                  d="M0 0 C 10 -12, 30 -18, 38 -6 Z"
                  transform={`rotate(${a})`}
                  className="kp-blade"
                />
              ))}
            </g>
          </g>
          <g transform="translate(20 250)">
            <text className="kp-t" x="0" y="-10">
              Background services
            </text>
            {Array.from({ length: services }, (_, i) => (
              <circle
                key={i}
                cx={8 + i * 22}
                cy="10"
                r="6"
                className="kp-svc"
                style={{ opacity: i < on ? 1 : 0.15, transitionDelay: `${i * 22}ms` }}
              />
            ))}
          </g>
        </svg>

        <div className="kp-copy">
          <p className="kp-name">{p.name}</p>
          <p className="kp-intent">{p.intent}</p>
          <ul>
            {p.behaviour.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <p className="kp-fine">Planned behaviour. The drawing is illustrative, not a measurement.</p>
        </div>
      </div>
    </div>
  );
}
