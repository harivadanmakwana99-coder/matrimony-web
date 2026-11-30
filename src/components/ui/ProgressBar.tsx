import clsx from 'clsx';

export function ProgressBar({ value, label, className }: { value: number; label: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={className}>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-semibold text-ink">{label}</span>
        <span className="font-bold text-brand-800">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2.5 overflow-hidden rounded-full bg-brand-100"
      >
        <div className={clsx('h-full rounded-full bg-gradient-to-r from-brand-700 to-gold-400 transition-all')} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
