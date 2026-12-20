import { useState } from 'react';
import { Folder, FileText, FileCode, Image as ImageIcon, HardDrive, ChevronRight } from 'lucide-react';

const tree: Record<string, { name: string; kind: 'dir' | 'text' | 'code' | 'image' }[]> = {
  Home: [
    { name: 'Desktop', kind: 'dir' },
    { name: 'Documents', kind: 'dir' },
    { name: 'Pictures', kind: 'dir' },
    { name: 'Projects', kind: 'dir' },
    { name: 'kiln.toml', kind: 'code' },
    { name: 'notes.md', kind: 'text' },
  ],
  Desktop: [],
  Documents: [{ name: 'reading-list.md', kind: 'text' }],
  Pictures: [
    { name: 'gale-crater.jpg', kind: 'image' },
    { name: 'bolivar.jpg', kind: 'image' },
  ],
  Projects: [
    { name: 'dotfiles', kind: 'dir' },
    { name: 'build.sh', kind: 'code' },
  ],
  dotfiles: [{ name: 'plasma.conf', kind: 'code' }],
};

const icon = { dir: Folder, text: FileText, code: FileCode, image: ImageIcon };

export function Files() {
  const [path, setPath] = useState(['Home']);
  const here = path[path.length - 1]!;
  const items = tree[here] ?? [];
  return (
    <div className="kd-files">
      <nav aria-label="Places" className="kd-places">
        {['Home', 'Documents', 'Pictures', 'Projects'].map((p) => (
          <button
            key={p}
            type="button"
            aria-current={here === p ? 'true' : undefined}
            onClick={() => setPath(p === 'Home' ? ['Home'] : ['Home', p])}
          >
            {p === 'Home' ? <HardDrive size={14} /> : <Folder size={14} />} {p}
          </button>
        ))}
      </nav>
      <div className="kd-files-main">
        <ol className="kd-crumbs" aria-label="Path">
          {path.map((p, i) => (
            <li key={p}>
              <button type="button" onClick={() => setPath(path.slice(0, i + 1))}>
                {p}
              </button>
              {i < path.length - 1 && <ChevronRight size={12} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        {items.length === 0 ? (
          <p className="kd-empty">This folder is empty.</p>
        ) : (
          <ul className="kd-grid">
            {items.map((it) => {
              const I = icon[it.kind];
              return (
                <li key={it.name}>
                  <button
                    type="button"
                    onDoubleClick={() => it.kind === 'dir' && setPath([...path, it.name])}
                    onKeyDown={(e) => e.key === 'Enter' && it.kind === 'dir' && setPath([...path, it.name])}
                  >
                    <I size={30} strokeWidth={1.4} aria-hidden="true" />
                    <span>{it.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="kd-hint">Double-click or press Enter on a folder to open it.</p>
      </div>
    </div>
  );
}
