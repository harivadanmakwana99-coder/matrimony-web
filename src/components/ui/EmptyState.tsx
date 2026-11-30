import type { ReactNode } from 'react';

export function EmptyState({ title, body, action }: { title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-200 bg-white px-6 py-12 text-center">
      <div aria-hidden="true" className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-brand-50 text-2xl text-brand-700">
        ✿
      </div>
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      {body && <p className="mx-auto mt-1 max-w-md text-muted">{body}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
