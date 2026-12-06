import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { converterRoutes } from '@/lib/converters';
import { sitePath } from '@/lib/site-url';

interface Item { slug: string; label: string; category: string }

/** Ctrl/Cmd+K search over every converter page. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const items: Item[] = useMemo(
    () => converterRoutes.map((r) => ({ slug: r.slug, label: r.label.replace('→', 'to'), category: r.category })),
    [],
  );
  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = terms.length ? items.filter((i) => terms.every((t) => i.label.toLowerCase().includes(t))) : items.slice(0, 12);
    return list.slice(0, 30);
  }, [q, items]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const go = (i: Item | undefined) => {
    if (!i) return;
    onClose();
    navigate(sitePath(i.slug));
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-foreground/40 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Search converters"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[14px] border border-border bg-card shadow-2xl">
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              else if (e.key === 'Enter') go(results[active]);
            }}
            placeholder="Search converters, e.g. png to pdf"
            aria-label="Search converters"
            className="h-12 flex-1 bg-transparent focus-visible:outline-none text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">No converter found.</li>}
          {results.map((r, i) => (
            <li key={r.slug}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-sm font-semibold ${i === active ? 'bg-brand text-brand-foreground' : 'text-foreground'}`}
              >
                <span>{r.label}</span>
                <span className={`text-[11px] font-medium ${i === active ? 'text-brand-foreground/70' : 'text-muted-foreground'}`}>{r.category}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
