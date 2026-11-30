import type { ReactNode } from 'react';

export interface DetailItem {
  label: string;
  value: ReactNode;
  /** span both columns (long text) */
  wide?: boolean;
}

const isEmpty = (v: ReactNode) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0);

/** Label/value grid that skips empty values. */
export function DetailList({ items }: { items: DetailItem[] }) {
  const shown = items.filter((i) => !isEmpty(i.value));
  if (shown.length === 0) return null;
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {shown.map((i) => (
        <div key={i.label} className={i.wide ? 'sm:col-span-2' : undefined}>
          <dt className="text-sm text-muted">{i.label}</dt>
          <dd className="whitespace-pre-line font-medium text-ink">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}
