import clsx from 'clsx';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export function StatusBadge({ verified }: { verified: boolean }) {
  const { t } = useTranslation();
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold',
        verified ? 'bg-emerald-50 text-emerald-700' : 'bg-gold-50 text-gold-700',
      )}
    >
      <span aria-hidden="true">{verified ? '✓' : '•'}</span>
      {verified ? t('verification.verified') : t('verification.pending')}
    </span>
  );
}

export function VerificationCard({ title, badge, children }: { title: string; badge: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-100">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        {badge}
      </div>
      {children}
    </section>
  );
}
