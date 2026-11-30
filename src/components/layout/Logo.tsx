import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { config } from '@/config';

export function Logo({ to = '/' }: { to?: string }) {
  const { i18n } = useTranslation();
  const name = i18n.resolvedLanguage === 'en' ? config.appName.en : config.appName.gu;
  return (
    <Link to={to} className="flex items-center gap-2 rounded-lg" aria-label={name}>
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#9f1239" />
        <path
          d="M32 47s-15-8.6-15-19.5C17 21.7 21.3 18 26 18c2.8 0 4.8 1.4 6 3.3 1.2-1.9 3.2-3.3 6-3.3 4.7 0 9 3.7 9 9.5C47 38.4 32 47 32 47z"
          fill="#fbbf24"
        />
      </svg>
      <span className="font-display text-2xl font-bold text-brand-800">{name}</span>
    </Link>
  );
}
