import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { useUnreadCount } from './notificationsApi';

export function NotificationBell() {
  const { t } = useTranslation();
  const { data: count = 0 } = useUnreadCount();
  const label = count > 0 ? t('notifications.bellUnread', { count }) : t('notifications.title');
  return (
    <NavLink
      to="/notifications"
      aria-label={label}
      title={label}
      className={({ isActive }) =>
        clsx('relative inline-flex size-11 items-center justify-center rounded-xl', isActive ? 'bg-brand-50 text-brand-800' : 'text-muted hover:bg-brand-50 hover:text-brand-800')
      }
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 003.4 0" />
      </svg>
      {count > 0 && (
        <span aria-hidden="true" className="absolute right-1 top-1 min-w-5 rounded-full bg-brand-700 px-1 text-center text-xs font-bold leading-5 text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </NavLink>
  );
}
