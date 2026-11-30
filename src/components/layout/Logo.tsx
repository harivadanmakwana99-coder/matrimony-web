import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { config } from '@/config';

export function Logo({ to = '/' }: { to?: string }) {
  const { i18n } = useTranslation();
  const name = i18n.resolvedLanguage === 'en' ? config.appName.en : config.appName.gu;
  return (
    <Link to={to} className="flex items-center gap-2 rounded-lg" aria-label={name}>
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#9f1239"/>
        <ellipse cx="32" cy="53" rx="25" ry="5" fill="none" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="1.5 2.5" strokeLinecap="round" opacity=".7"/>
        <path d="M26 49h12l-2 5h-8z" fill="#f59e0b"/>
        <path d="M32 35c3.5 3 6 6.5 6 9.5a6 6 0 0 1-12 0c0-2.5 1.2-4.5 2.6-6 0 2 .9 3.2 2.1 3.6-.8-2.8.1-5.2 1.3-7.1z" fill="#fbbf24"/>
        <path d="M32.3 41.5c1.5 1.5 2.6 3 2.6 4.4a2.9 2.9 0 0 1-5.8 0c0-1.6 1.2-3.1 3.2-4.4z" fill="#fde68a"/>
        <path d="M11.4 18.6a4.6 4.6 0 0 1 9.2 0z" fill="#fde68a"/>
        <circle cx="16" cy="21" r="3.6" fill="#fbbf24"/>
        <path d="M20.2 14.6l1.6-2.4" stroke="#fde68a" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M11.5 26.5q4.5-2.2 9 0l2 19h-13z" fill="#fbbf24"/>
        <rect x="12.6" y="45" width="2.6" height="9" rx="1" fill="#fbbf24"/>
        <rect x="16.8" y="45" width="2.6" height="9" rx="1" fill="#fbbf24"/>
        <path d="M48 14c-4.2 0-6.2 3.6-6.2 7.6L40 30h16l-1.8-8.4c0-4-2-7.6-6.2-7.6z" fill="#fbbf24"/>
        <circle cx="48" cy="21.5" r="3" fill="#fde68a"/>
        <path d="M42.6 30h10.8l4.8 24H37.8z" fill="#fbbf24"/>
        <path d="M21 31Q32 23.5 43 31" fill="none" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="32" cy="27.4" r="1.6" fill="#fde68a"/>
      </svg>
      <span className="font-display text-2xl font-bold text-brand-800">{name}</span>
    </Link>
  );
}
