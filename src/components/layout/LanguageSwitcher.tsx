import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { Language } from '@/shared';

const OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'en', label: 'English' },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n, t } = useTranslation();
  const current = i18n.resolvedLanguage;
  return (
    <div role="group" aria-label={t('common.language')} className={clsx('inline-flex rounded-xl bg-brand-50 p-1', className)}>
      {OPTIONS.map((o) => (
        <button
          key={o.code}
          type="button"
          lang={o.code}
          aria-pressed={current === o.code}
          onClick={() => void i18n.changeLanguage(o.code)}
          className={clsx(
            'rounded-lg px-3 py-1 text-sm font-semibold transition-colors',
            current === o.code ? 'bg-white text-brand-800 shadow-sm' : 'text-muted hover:text-brand-800',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
