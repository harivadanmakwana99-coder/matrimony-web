import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useAuth } from '@/features/auth/AuthProvider';

/**
 * Artwork lives in /public/images as plain SVG files (small, sharp on every
 * screen, no third-party licensing). Replace them with real community photos
 * any time — keep the same file names or update the paths here.
 */
const IMG = {
  hero: '/images/hero-couple.svg',
  toran: '/images/toran.svg',
  mandala: '/images/mandala.svg',
  steps: ['/images/icon-kalash.svg', '/images/icon-varmala.svg', '/images/icon-rings.svg'],
};

const icon = {
  shield: 'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z M9 12l2 2 4-4',
  check: 'M20 6L9 17l-5-5',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
};

function Icon({ d, className = 'size-6' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.split(' M').map((p, i) => (
        <path key={i} d={i === 0 ? p : `M${p}`} />
      ))}
    </svg>
  );
}

/** Decorative marigold-and-mango-leaf garland strip. */
function Toran({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-9 w-full bg-repeat-x sm:h-11 ${className}`}
      style={{ backgroundImage: `url(${IMG.toran})`, backgroundSize: 'auto 100%' }}
    />
  );
}

export function LandingPage() {
  const { t } = useTranslation();
  const { status } = useAuth();
  const showStickyCta = status === 'anonymous';

  const trust = [
    { icon: icon.shield, title: t('landing.trust.privacyTitle'), body: t('landing.trust.privacyBody') },
    { icon: icon.check, title: t('landing.trust.verifiedTitle'), body: t('landing.trust.verifiedBody') },
    { icon: icon.heart, title: t('landing.trust.gujaratiTitle'), body: t('landing.trust.gujaratiBody') },
  ];
  const steps = [1, 2, 3].map((n) => ({
    n,
    img: IMG.steps[n - 1]!,
    title: t(`landing.how.step${n}Title`),
    body: t(`landing.how.step${n}Body`),
  }));
  const samajPoints = [t('landing.samaj.point1'), t('landing.samaj.point2'), t('landing.samaj.point3')];

  return (
    <div className={showStickyCta ? 'pb-20 sm:pb-0' : undefined}>
      {/* ------------------------------------------------------------ hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-900 via-brand-800 to-brand-700 text-white">
        <Toran />
        <img
          src={IMG.mandala}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-24 w-80 opacity-10 sm:w-[28rem]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-8 sm:pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-12 lg:pb-20">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-gold-300 ring-1 ring-gold-300/40">
              <span aria-hidden="true">🪔</span>
              {t('landing.badge')}
            </span>
            <h1 className="mt-5 font-display text-[2rem] font-bold leading-snug sm:text-5xl sm:leading-tight">
              {t('landing.heroTitle')}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-brand-100 sm:text-lg lg:mx-0">{t('landing.heroSubtitle')}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                to="/register"
                className="inline-flex h-13 items-center justify-center rounded-xl bg-gold-400 px-7 text-lg font-semibold text-brand-950 shadow-lg hover:bg-gold-300"
              >
                {t('landing.ctaPrimary')}
              </Link>
              <Link
                to="/login"
                className="inline-flex h-13 items-center justify-center rounded-xl px-7 text-lg font-semibold text-white ring-1 ring-white/40 hover:bg-white/10"
              >
                {t('landing.ctaSecondary')}
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[18rem] sm:max-w-sm lg:max-w-md">
            <img
              src={IMG.hero}
              alt={t('landing.heroImageAlt')}
              width={400}
              height={440}
              fetchPriority="high"
              className="h-auto w-full drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ our samaj */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm ring-1 ring-brand-100 sm:p-10">
          <img
            src={IMG.mandala}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 w-72 opacity-15 sm:w-96"
          />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-brand-900 sm:text-3xl">{t('landing.samaj.title')}</h2>
            <p className="mt-3 text-muted sm:text-lg">{t('landing.samaj.body')}</p>
            <ul className="mt-6 space-y-3">
              {samajPoints.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                    <Icon d={icon.check} className="size-4" />
                  </span>
                  <span className="font-medium text-ink">{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ trust */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:pb-16">
        <h2 className="text-center font-display text-2xl font-bold text-brand-900 sm:text-3xl">{t('landing.trust.title')}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {trust.map((item) => (
            <div key={item.title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-100 sm:block sm:p-6">
              <div className="inline-flex h-fit shrink-0 rounded-xl bg-brand-50 p-3 text-brand-800 sm:mb-4">
                <Icon d={item.icon} />
              </div>
              <div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="mt-1 text-muted sm:mt-2">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ how it works */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-2xl font-bold text-brand-900 sm:text-3xl">{t('landing.how.title')}</h2>
          <ol className="mt-8 grid gap-6 sm:mt-10 md:grid-cols-3 md:gap-8">
            {steps.map((s) => (
              <li key={s.n} className="flex items-center gap-4 md:flex-col md:text-center">
                <div className="relative shrink-0">
                  <img src={s.img} alt="" aria-hidden="true" width={96} height={96} className="size-20 md:size-24" />
                  <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-brand-800 text-sm font-bold text-white ring-2 ring-white">
                    {s.n}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold md:mt-3">{s.title}</h3>
                  <p className="mt-1 text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 to-brand-900 text-center text-white">
          <Toran />
          <img
            src={IMG.mandala}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/2 w-80 -translate-x-1/2 opacity-10"
          />
          <div className="relative px-6 pb-10 pt-6 sm:pb-12">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('landing.finalCtaTitle')}</h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-100">{t('landing.finalCtaBody')}</p>
            <Link
              to="/register"
              className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-gold-400 px-7 text-lg font-semibold text-brand-950 hover:bg-gold-300 sm:w-auto"
            >
              {t('common.registerFree')}
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ sticky mobile CTA */}
      {showStickyCta && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-100 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur sm:hidden">
          <Link
            to="/register"
            className="flex h-12 w-full items-center justify-center rounded-xl bg-brand-800 text-lg font-semibold text-white active:bg-brand-900"
          >
            {t('landing.stickyCta')}
          </Link>
        </div>
      )}
    </div>
  );
}
