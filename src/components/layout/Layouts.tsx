import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import clsx from 'clsx';
import { config } from '@/config';
import { useAuth } from '@/features/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import { CONTENT_SLUGS } from '@/shared';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

function SkipLink() {
  const { t } = useTranslation();
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
    >
      {t('common.skipToContent')}
    </a>
  );
}

function PublicHeader() {
  const { t } = useTranslation();
  const { status } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-brand-100 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Logo />
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block"><LanguageSwitcher /></div>
          {status === 'authenticated' ? (
            <Link to="/dashboard" className="rounded-xl bg-brand-800 px-4 py-2 font-semibold text-white hover:bg-brand-900">
              {t('common.dashboard')}
            </Link>
          ) : (
            <>
              <Link to="/login" className="rounded-xl px-3 py-2 font-semibold text-brand-800 hover:bg-brand-50">
                {t('common.login')}
              </Link>
              <Link
                to="/register"
                className="hidden rounded-xl bg-brand-800 px-4 py-2 font-semibold text-white hover:bg-brand-900 sm:inline-block"
              >
                {t('common.register')}
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="flex justify-center pb-2 sm:hidden">
        <LanguageSwitcher />
      </div>
    </header>
  );
}

function Footer() {
  const { t, i18n } = useTranslation();
  const name = i18n.resolvedLanguage === 'en' ? config.appName.en : config.appName.gu;
  return (
    <footer className="border-t border-brand-100 bg-white">
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 text-sm text-muted">
        <nav aria-label={t('footer.linksLabel')}>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {CONTENT_SLUGS.map((slug) => (
              <li key={slug}>
                <Link to={`/pages/${slug}`} className="font-medium text-ink hover:text-brand-800 hover:underline">
                  {t(`footer.links.${slug}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <p>{t('footer.tagline')}</p>
          <p>
            © {new Date().getFullYear()} {name}. {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <PublicHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

/** Centered card layout for auth screens. */
export function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <PublicHeader />
      <main id="main" className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}

const navItems = [
  { to: '/dashboard', key: 'nav.dashboard' },
  { to: '/search', key: 'nav.search' },
  { to: '/requests', key: 'nav.requests' },
  { to: '/profile', key: 'nav.myProfile' },
  { to: '/settings', key: 'nav.settings' },
] as const;

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  clsx('rounded-lg px-3 py-2 font-medium', isActive ? 'bg-brand-50 text-brand-800' : 'text-muted hover:text-brand-800');

export function AppLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu on navigation and on Escape.
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const onLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="sticky top-0 z-30 border-b border-brand-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-4">
            <Logo to="/dashboard" />
            <nav className="hidden gap-1 lg:flex" aria-label={t('nav.main')}>
              {navItems.map((n) => (
                <NavLink key={n.to} to={n.to} className={navLinkClass}>
                  {t(n.key)}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:block"><LanguageSwitcher /></div>
            <NotificationBell />
            <span className="hidden max-w-40 truncate text-sm font-medium text-ink xl:inline">{user?.fullName}</span>
            <div className="hidden lg:block">
              <Button variant="ghost" onClick={onLogout} loading={loggingOut}>
              {t('common.logout')}
              </Button>
            </div>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-xl text-brand-800 hover:bg-brand-50 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t('nav.closeMenu') : t('common.menu')}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div id="mobile-menu" className="border-t border-brand-100 bg-white px-4 pb-4 pt-2 lg:hidden">
            <nav aria-label={t('nav.main')}>
              <ul className="flex flex-col gap-1">
                {navItems.map((n) => (
                  <li key={n.to}>
                    <NavLink to={n.to} className={({ isActive }) => clsx(navLinkClass({ isActive }), 'block')}>
                      {t(n.key)}
                    </NavLink>
                  </li>
                ))}
                <li>
                  <NavLink to="/notifications" className={({ isActive }) => clsx(navLinkClass({ isActive }), 'block')}>
                    {t('nav.notifications')}
                  </NavLink>
                </li>
              </ul>
            </nav>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-brand-100 pt-3">
              <LanguageSwitcher className="sm:hidden" />
              <span className="truncate text-sm font-medium text-ink">{user?.fullName}</span>
              <Button variant="secondary" onClick={onLogout} loading={loggingOut}>
                {t('common.logout')}
              </Button>
            </div>
          </div>
        )}
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
