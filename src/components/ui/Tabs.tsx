import clsx from 'clsx';
import { useRef, type KeyboardEvent } from 'react';

export interface TabItem<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  label: string;
  items: readonly TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** id prefix: tab `${idPrefix}-tab-${value}`, panel `${idPrefix}-panel` */
  idPrefix: string;
}

/** WAI-ARIA tablist with arrow-key navigation. Render the panel with `id={`${idPrefix}-panel`}` and role="tabpanel". */
export function Tabs<T extends string>({ label, items, value, onChange, idPrefix }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % items.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next < 0) return;
    e.preventDefault();
    refs.current[next]?.focus();
    onChange(items[next]!.value);
  };
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded-xl bg-brand-50 p-1">
      {items.map((it, i) => {
        const selected = it.value === value;
        return (
          <button
            key={it.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${idPrefix}-tab-${it.value}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(it.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={clsx(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold transition-colors',
              selected ? 'bg-white text-brand-800 shadow-sm' : 'text-muted hover:text-brand-800',
            )}
          >
            {it.label}
            {it.count !== undefined && it.count > 0 && (
              <span className="rounded-full bg-brand-800 px-2 text-xs text-white">{it.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
