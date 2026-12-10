/**
 * ⌘K / Ctrl+K command palette: the site's only framework island (Preact, hydrated on idle).
 * Native <dialog> (focus trap, Escape, inert page), combobox + listbox semantics, arrow keys,
 * Enter to run. Every action here is also reachable from the normal UI, except the easter egg.
 * Side effects go through DOM events so the island holds no theme or hero logic:
 *   theme:set {mode} -> ThemeToggle, toast {text} -> Toast, signal:gm -> Hero
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Command } from './types';

interface Props {
  commands: Command[];
  labels: { title: string; placeholder: string; empty: string; hint: string };
  gmToast: string;
}

declare global {
  interface Window {
    __paletteQueued?: boolean;
  }
}

/** Higher is better; -1 = no match. Prefix > word start > substring > in-order letters (label only). */
function score(query: string, c: Command): number {
  if (c.secret) return query === c.secret ? 100 : -1;
  if (!query) return 0;
  const label = c.label.toLowerCase();
  const hay = `${label} ${c.keywords ?? ''} ${c.hint ?? ''}`.toLowerCase();
  if (label.startsWith(query)) return 50;
  if (new RegExp(`\\b${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(hay)) return 40;
  if (hay.includes(query)) return 30;
  // Letters in order, label only (keywords and hints would make this too loose).
  let i = 0;
  for (const ch of label) if (ch === query[i]) i++;
  return i === query.length ? 10 : -1;
}

function run(c: Command, gmToast: string) {
  const a = c.action;
  const toast = (text: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { text } }));
  switch (a.kind) {
    case 'go':
      window.location.href = a.href;
      break;
    case 'open':
      window.open(a.href, '_blank', 'noopener');
      break;
    case 'copy':
      navigator.clipboard.writeText(a.text).then(
        () => toast(a.done),
        () => toast(a.text),
      );
      break;
    case 'theme':
      window.dispatchEvent(new CustomEvent('theme:set', { detail: { mode: a.mode } }));
      break;
    case 'gm':
      window.dispatchEvent(new CustomEvent('signal:gm'));
      toast(gmToast);
      break;
  }
}

export default function CommandPalette({ commands, labels, gmToast }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      commands
        .map((c, i) => ({ c, s: score(q, c), i }))
        .filter((r) => r.s >= 0)
        .sort((a, b) => (q ? b.s - a.s || a.i - b.i : a.i - b.i))
        .map((r) => r.c),
    [commands, q],
  );
  // With a query, results are one ranked list; without, they're grouped in source order.
  const groups = useMemo(() => {
    if (q) return [{ name: labels.title, items: results }];
    const out: { name: string; items: Command[] }[] = [];
    for (const c of results) {
      const g = out.find((x) => x.name === c.group);
      if (g) g.items.push(c);
      else out.push({ name: c.group, items: [c] });
    }
    return out;
  }, [results, q, labels.title]);

  const open = () => {
    window.__paletteQueued = false;
    const d = dialog.current;
    if (!d || d.open) return;
    opener.current = document.activeElement;
    setQuery('');
    setActive(0);
    d.showModal();
    input.current?.focus();
  };
  const close = () => dialog.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialog.current?.open) close();
        else open();
      }
    };
    const onOpen = () => open();
    window.addEventListener('keydown', onKey);
    window.addEventListener('palette:open', onOpen);
    if (window.__paletteQueued) open();
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('palette:open', onOpen);
    };
  }, []);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    document.getElementById(`cmd-${results[active]?.id ?? ''}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, results]);

  const choose = (c: Command | undefined) => {
    if (!c) return;
    close();
    run(c, gmToast);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const n = results.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (n ? (a + 1) % n : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (n ? (a - 1 + n) % n : 0));
    } else if (e.key === 'Home' && e.ctrlKey) {
      setActive(0);
    } else if (e.key === 'End' && e.ctrlKey) {
      setActive(Math.max(0, n - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Tab') {
      e.preventDefault(); // the input is the only stop; arrows move through the list
    }
  };

  const activeId = results[active] ? `cmd-${results[active].id}` : undefined;
  let index = -1;

  return (
    <dialog
      ref={dialog}
      class="palette"
      aria-labelledby="palette-title"
      onClose={() => {
        const el = opener.current;
        if (el instanceof HTMLElement) el.focus();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close(); // backdrop click
      }}
    >
      <div class="palette__box">
        <h2 id="palette-title" class="visually-hidden">
          {labels.title}
        </h2>
        <div class="palette__field">
          <span class="palette__prompt" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={input}
            class="palette__input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            aria-label={labels.placeholder}
            placeholder={labels.placeholder}
            autocomplete="off"
            spellcheck={false}
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            onKeyDown={onKeyDown}
          />
          <kbd class="palette__esc">Esc</kbd>
        </div>
        <div id="palette-list" role="listbox" aria-label={labels.title} class="palette__list">
          {results.length === 0 && (
            <p class="palette__empty" role="presentation">
              {labels.empty}
            </p>
          )}
          {groups.map((g) => (
            <div role="group" aria-label={g.name} key={g.name} class="palette__group">
              {!q && (
                <p class="palette__group-name" aria-hidden="true">
                  {g.name}
                </p>
              )}
              {g.items.map((c) => {
                index++;
                const i = index;
                return (
                  <div
                    id={`cmd-${c.id}`}
                    key={c.id}
                    role="option"
                    aria-selected={i === active}
                    class="palette__item"
                    onMouseMove={() => i !== active && setActive(i)}
                    onClick={() => choose(c)}
                  >
                    <span>{c.label}</span>
                    {c.hint && <span class="palette__hint">{c.hint}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p class="palette__foot" aria-hidden="true">
          {labels.hint}
        </p>
      </div>
    </dialog>
  );
}
