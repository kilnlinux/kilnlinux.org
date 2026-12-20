import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { runCommand } from '../../../lib/terminal';

interface Line {
  kind: 'in' | 'out';
  text: string;
}

const intro: Line[] = [
  { kind: 'out', text: 'Kiln demo shell, simulated in your browser. Nothing you type is executed.' },
  { kind: 'out', text: "Type 'help' to list commands." },
];

export function Terminal() {
  const [lines, setLines] = useState<Line[]>(intro);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' }); // braces: newer Chromium returns a Promise here, which React would treat as a cleanup
  }, [lines]);

  const submit = (e: { preventDefault(): void }) => {
    e.preventDefault();
    const res = runCommand(value);
    setLines((l) =>
      res.clear
        ? []
        : [...l, { kind: 'in', text: value }, ...res.out.map((text) => ({ kind: 'out' as const, text }))],
    );
    if (value.trim()) setHistory((h) => [value, ...h].slice(0, 30));
    setValue('');
    setCursor(-1);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(-1, Math.min(history.length - 1, cursor + (e.key === 'ArrowUp' ? 1 : -1)));
      setCursor(next);
      setValue(next === -1 ? '' : history[next]!);
    }
  };

  return (
    <div className="kd-term" onClick={() => input.current?.focus()}>
      <div role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((l, i) => (
          <div key={i} className={l.kind === 'in' ? 'in' : undefined}>
            {l.kind === 'in' && <span className="prompt">visitor@kiln ~ $ </span>}
            {l.text}
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="kd-term-row">
        <label htmlFor="kd-term-input" className="prompt">
          visitor@kiln ~ $
        </label>
        <input
          id="kd-term-input"
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Terminal command"
          maxLength={80}
        />
      </form>
      <div ref={end} />
    </div>
  );
}
