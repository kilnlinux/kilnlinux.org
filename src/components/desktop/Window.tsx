import { useRef, type ReactNode, type KeyboardEvent, type PointerEvent } from 'react';
import { Minus, Square, Copy, X } from 'lucide-react';
import type { Action, Win } from './state';

interface Props {
  win: Win;
  title: string;
  active: boolean;
  area: { w: number; h: number };
  panelSpace: { top: number; bottom: number };
  dispatch: (a: Action) => void;
  children: ReactNode;
}

export function Window({ win, title, active, area, panelSpace, dispatch, children }: Props) {
  const drag = useRef<{ mode: 'move' | 'resize'; sx: number; sy: number; ox: number; oy: number } | null>(
    null,
  );
  const clampX = (x: number) => Math.max(-win.w + 80, Math.min(area.w - 80, x));
  const clampY = (y: number) => Math.max(panelSpace.top, Math.min(area.h - panelSpace.bottom - 36, y));

  const start = (mode: 'move' | 'resize') => (e: PointerEvent<HTMLElement>) => {
    if (win.maximized || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      mode,
      sx: e.clientX,
      sy: e.clientY,
      ox: mode === 'move' ? win.x : win.w,
      oy: mode === 'move' ? win.y : win.h,
    };
    dispatch({ type: 'focus', id: win.id });
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (d.mode === 'move') dispatch({ type: 'move', id: win.id, x: clampX(d.ox + dx), y: clampY(d.oy + dy) });
    else
      dispatch({
        type: 'resize',
        id: win.id,
        w: Math.min(area.w - win.x, d.ox + dx),
        h: Math.min(area.h - win.y, d.oy + dy),
      });
  };
  const end = () => (drag.current = null);

  // Keyboard: arrows move the focused title bar, Shift+arrows resize.
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const step = 24;
    const dir: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const v = dir[e.key];
    if (!v || win.maximized) return;
    e.preventDefault();
    if (e.shiftKey) dispatch({ type: 'resize', id: win.id, w: win.w + v[0] * step, h: win.h + v[1] * step });
    else
      dispatch({ type: 'move', id: win.id, x: clampX(win.x + v[0] * step), y: clampY(win.y + v[1] * step) });
  };

  const style = win.maximized
    ? {
        left: 0,
        top: panelSpace.top,
        width: area.w,
        height: area.h - panelSpace.top - panelSpace.bottom,
        zIndex: win.z,
      }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <section
      className={`kd-win${active ? ' is-active' : ''}${win.maximized ? ' is-max' : ''}`}
      style={style}
      hidden={win.minimized}
      role="dialog"
      aria-label={title}
      onPointerDownCapture={() => !active && dispatch({ type: 'focus', id: win.id })}
      onKeyDown={(e) =>
        e.key === 'Escape' && e.target === e.currentTarget && dispatch({ type: 'minimize', id: win.id })
      }
      tabIndex={-1}
    >
      <header
        className="kd-titlebar"
        onPointerDown={start('move')}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={(e) =>
          !(e.target as HTMLElement).closest('button') && dispatch({ type: 'toggleMax', id: win.id })
        }
        onKeyDown={onKey}
        tabIndex={0}
        aria-label={`${title} title bar. Arrow keys move, Shift and arrow keys resize.`}
      >
        <span className="kd-title">{title}</span>
        <div className="kd-controls">
          <button
            type="button"
            aria-label={`Minimize ${title}`}
            onClick={() => dispatch({ type: 'minimize', id: win.id })}
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            aria-label={win.maximized ? `Restore ${title}` : `Maximize ${title}`}
            onClick={() => dispatch({ type: 'toggleMax', id: win.id })}
          >
            {win.maximized ? <Copy size={12} /> : <Square size={12} />}
          </button>
          <button
            type="button"
            className="kd-close"
            aria-label={`Close ${title}`}
            onClick={() => dispatch({ type: 'close', id: win.id })}
          >
            <X size={14} />
          </button>
        </div>
      </header>
      <div className="kd-content">{children}</div>
      {!win.maximized && (
        <span
          className="kd-resize"
          aria-hidden="true"
          onPointerDown={start('resize')}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        />
      )}
    </section>
  );
}
