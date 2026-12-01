import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import clsx from 'clsx';
import { useAuth } from '@/features/auth/AuthProvider';
import { useReveal } from '@/lib/useReveal';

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
  lock: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  unlock: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 6.8-1.2',
  phone: 'M7 3h10v18H7z M11 18h2',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  undo: 'M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',
  gift: 'M4 11h16v9H4z M3 7h18v4H3z M12 7v13 M12 7c-2-4-6-3-5 0 M12 7c2-4 6-3 5 0',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.5 3 2.5 15 0 18 M12 3c-2.5 3-2.5 15 0 18',
  mail: 'M4 6h16v12H4z M4 7l8 6 8-6',
  chevron: 'M6 9l6 6 6-6',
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

/** CSS custom property for the stagger delay used by `.reveal`. */
const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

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

/** Marigold and rose petals drifting down. Fixed values so renders are stable. */
const PETALS = [
  { left: '6%', size: 12, dur: 14, delay: 0, drift: 60, color: '#fbbf24' },
  { left: '16%', size: 9, dur: 18, delay: 4, drift: -30, color: '#fd9bad' },
  { left: '27%', size: 14, dur: 16, delay: 9, drift: 50, color: '#f59e0b' },
  { left: '39%', size: 10, dur: 20, delay: 2, drift: -50, color: '#fcd34d' },
  { left: '52%', size: 12, dur: 15, delay: 7, drift: 40, color: '#fd9bad' },
  { left: '63%', size: 9, dur: 19, delay: 11, drift: -40, color: '#fbbf24' },
  { left: '74%', size: 13, dur: 17, delay: 5, drift: 30, color: '#f59e0b' },
  { left: '85%', size: 10, dur: 21, delay: 1, drift: -60, color: '#fcd34d' },
  { left: '94%', size: 11, dur: 16, delay: 13, drift: 20, color: '#fd9bad' },
];

function Petals() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              background: p.color,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Small diya with a flickering flame, used as a section ornament. */
function Diya({ className = 'h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" className={className} aria-hidden="true">
      <path className="animate-flicker" d="M20 2c3 4 4.5 7 4.5 9.5a4.5 4.5 0 0 1-9 0C15.5 9 17 6 20 2z" fill="#fbbf24" />
      <path d="M20 8c1.3 1.8 2 3.2 2 4.3a2 2 0 0 1-4 0c0-1.1.7-2.5 2-4.3z" fill="#fde68a" />
      <path d="M4 18h32c0 6-7 11-16 11S4 24 4 18z" fill="#b45309" />
      <path d="M4 18h32" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Section heading with a diya ornament and gold rules on either side. */
function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="reveal flex flex-col items-center text-center">
      <div className="flex items-center gap-3">
        <span className="h-px w-10 bg-gold-400 sm:w-16" />
        <Diya className="h-7" />
        <span className="h-px w-10 bg-gold-400 sm:w-16" />
      </div>
      <h2 className="mt-3 font-display text-2xl font-bold text-brand-900 sm:text-3xl">{children}</h2>
    </div>
  );
}

const STAGE_MS = 3200;

/** Animated walkthrough of the biodata approval flow, on a sample profile card. */
function PrivacyDemo() {
  const { t } = useTranslation();
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setStage((s) => (s + 1) % 3), STAGE_MS);
    return () => window.clearInterval(id);
  }, [auto]);

  const stages = [
    { title: t('landing.privacyDemo.stage1'), body: t('landing.privacyDemo.stage1Body'), icon: icon.lock },
    { title: t('landing.privacyDemo.stage2'), body: t('landing.privacyDemo.stage2Body'), icon: icon.mail },
    { title: t('landing.privacyDemo.stage3'), body: t('landing.privacyDemo.stage3Body'), icon: icon.unlock },
  ];
  const open = stage === 2;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
      {/* steps */}
      <ol className="space-y-3">
        {stages.map((s, i) => (
          <li key={i} className="reveal" style={delay(i * 120)}>
            <button
              type="button"
              onClick={() => {
                setAuto(false);
                setStage(i);
              }}
              aria-pressed={stage === i}
              className={clsx(
                'flex w-full items-start gap-4 rounded-2xl p-4 text-left transition-all duration-500',
                stage === i ? 'bg-white text-ink shadow-xl ring-1 ring-gold-300' : 'bg-white/5 text-white ring-1 ring-white/15 hover:bg-white/10',
              )}
            >
              <span
                className={clsx(
                  'flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-500',
                  stage === i ? 'bg-brand-800 text-gold-300' : 'bg-white/10 text-gold-300',
                )}
              >
                <Icon d={s.icon} />
              </span>
              <span>
                <span className="block text-lg font-bold">{s.title}</span>
                <span className={clsx('block', stage === i ? 'text-muted' : 'text-brand-100')}>{s.body}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* sample card */}
      <div className="reveal mx-auto w-full max-w-sm" style={delay(200)}>
        <div className="relative rounded-3xl bg-white p-5 text-ink shadow-2xl ring-1 ring-gold-300/60">
          <span className="absolute -top-3 left-5 rounded-full bg-gold-400 px-3 py-0.5 text-xs font-bold text-brand-950">
            {t('landing.privacyDemo.sample')}
          </span>
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-gold-100 font-display text-2xl font-bold text-brand-800">
              {t('landing.privacyDemo.sampleName').charAt(0)}
            </div>
            <div>
              <p className="font-display text-xl font-bold text-brand-900">{t('landing.privacyDemo.sampleName')}</p>
              <p className="text-sm text-muted">{t('landing.privacyDemo.sampleMeta')}</p>
            </div>
          </div>

          {/* biodata lines: blurred until approved */}
          <div className="relative mt-5 overflow-hidden rounded-2xl bg-cream p-4">
            <div className={clsx('space-y-2.5 transition-all duration-700', open ? 'blur-0' : 'blur-[5px]')}>
              {[90, 70, 82, 60, 76].map((w, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="h-2.5 w-14 shrink-0 rounded-full bg-brand-200" />
                  <span className="h-2.5 rounded-full bg-ink/15" style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
            <div className={clsx('absolute inset-0 flex items-center justify-center transition-opacity duration-700', open ? 'opacity-0' : 'opacity-100')}>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-brand-800 shadow">
                <Icon d={icon.lock} className="size-4" />
                {t('landing.privacyDemo.locked')}
              </span>
            </div>
          </div>

          {/* footer changes with the stage */}
          <div className="mt-4 h-11">
            {stage === 0 && (
              <div key="s0" className="animate-fade-up flex h-full items-center justify-center gap-2 text-sm text-muted">
                <Icon d={icon.eye} className="size-4" />
                {t('landing.privacyDemo.stage1Body')}
              </div>
            )}
            {stage === 1 && (
              <div key="s1" className="animate-fade-up grid h-full grid-cols-2 gap-2">
                <span className="shimmer relative flex items-center justify-center overflow-hidden rounded-xl bg-brand-800 font-semibold text-white">
                  {t('landing.privacyDemo.approve')}
                </span>
                <span className="flex items-center justify-center rounded-xl font-semibold text-ink ring-1 ring-ink/15">
                  {t('landing.privacyDemo.decline')}
                </span>
              </div>
            )}
            {stage === 2 && (
              <div key="s2" className="animate-fade-up flex h-full items-center justify-center gap-2 rounded-xl bg-emerald-50 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <Icon d={icon.check} className="size-5" />
                {t('landing.privacyDemo.open')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Faq() {
  const { t } = useTranslation();
  const items = [1, 2, 3, 4, 5, 6].map((n) => ({ q: t(`landing.faq.q${n}`), a: t(`landing.faq.a${n}`) }));
  return (
    <div className="mx-auto mt-8 max-w-3xl space-y-3">
      {items.map((it, i) => (
        <details
          key={i}
          className="reveal group rounded-2xl bg-white shadow-sm ring-1 ring-brand-100 transition-shadow open:shadow-md open:ring-gold-300"
          style={delay(i * 60)}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {it.q}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-800 transition-transform duration-300 group-open:rotate-180">
              <Icon d={icon.chevron} className="size-4" />
            </span>
          </summary>
          <p className="px-5 pb-5 text-muted">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function LandingPage() {
  const { t } = useTranslation();
  const { status } = useAuth();
  const showStickyCta = status === 'anonymous';
  useReveal();

  const highlights = [
    { icon: icon.gift, label: t('landing.highlights.free') },
    { icon: icon.shield, label: t('landing.highlights.approval') },
    { icon: icon.check, label: t('landing.highlights.reviewed') },
    { icon: icon.globe, label: t('landing.highlights.language') },
  ];
  const trust = [
    { icon: icon.lock, title: t('landing.trust.privacyTitle'), body: t('landing.trust.privacyBody') },
    { icon: icon.check, title: t('landing.trust.verifiedTitle'), body: t('landing.trust.verifiedBody') },
    { icon: icon.phone, title: t('landing.trust.contactTitle'), body: t('landing.trust.contactBody') },
    { icon: icon.shield, title: t('landing.trust.moderatedTitle'), body: t('landing.trust.moderatedBody') },
    { icon: icon.undo, title: t('landing.trust.revokeTitle'), body: t('landing.trust.revokeBody') },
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
        <Petals />
        <img
          src={IMG.mandala}
          alt=""
          aria-hidden="true"
          className="animate-spin-slow pointer-events-none absolute -left-32 top-24 w-80 opacity-10 sm:w-[28rem]"
        />
        <img
          src={IMG.mandala}
          alt=""
          aria-hidden="true"
          className="animate-spin-slow pointer-events-none absolute -bottom-40 -right-40 hidden w-[30rem] opacity-[0.07] [animation-direction:reverse] lg:block"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-8 sm:pb-20 sm:pt-12 lg:grid-cols-2 lg:gap-12 lg:pb-24">
          <div className="text-center lg:text-left">
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-gold-300 ring-1 ring-gold-300/40 backdrop-blur">
              <span aria-hidden="true">🪔</span>
              {t('landing.badge')}
            </span>
            <h1 className="animate-fade-up mt-5 font-display text-[2rem] font-bold leading-snug [animation-delay:120ms] sm:text-5xl sm:leading-tight">
              {t('landing.heroTitle')}
            </h1>
            <div className="animate-fade-up mx-auto mt-4 h-1 w-24 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 [animation-delay:220ms] lg:mx-0" />
            <p className="animate-fade-up mx-auto mt-4 max-w-xl text-base text-brand-100 [animation-delay:300ms] sm:text-lg lg:mx-0">
              {t('landing.heroSubtitle')}
            </p>
            <div className="animate-fade-up mt-7 flex flex-col gap-3 [animation-delay:420ms] sm:flex-row sm:justify-center lg:justify-start">
              <Link
                to="/register"
                className="shimmer relative inline-flex h-13 items-center justify-center overflow-hidden rounded-xl bg-gold-400 px-7 text-lg font-semibold text-brand-950 shadow-lg shadow-black/20 transition-transform hover:-translate-y-0.5 hover:bg-gold-300"
              >
                {t('landing.ctaPrimary')}
              </Link>
              <Link
                to="/login"
                className="inline-flex h-13 items-center justify-center rounded-xl px-7 text-lg font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-white/10"
              >
                {t('landing.ctaSecondary')}
              </Link>
            </div>
          </div>

          <div className="animate-fade-up relative mx-auto w-full max-w-[18rem] [animation-delay:250ms] sm:max-w-sm lg:max-w-md">
            <div aria-hidden="true" className="animate-glow absolute inset-6 rounded-full bg-gold-400/40 blur-3xl" />
            <img
              src={IMG.hero}
              alt={t('landing.heroImageAlt')}
              width={400}
              height={440}
              fetchPriority="high"
              className="animate-float relative h-auto w-full drop-shadow-2xl"
            />
          </div>
        </div>

        {/* curved bottom edge into the cream page */}
        <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 block h-8 w-full sm:h-12">
          <path d="M0 60V30C240 0 480 0 720 22s480 38 720 8v30z" fill="var(--color-cream)" />
        </svg>
      </section>

      {/* ------------------------------------------------------------ highlights */}
      <section className="relative z-10 mx-auto -mt-2 max-w-6xl px-4">
        <ul className="grid grid-cols-2 gap-2 rounded-3xl bg-white p-3 shadow-xl ring-1 ring-brand-100 sm:gap-3 sm:p-4 lg:grid-cols-4">
          {highlights.map((h, i) => (
            <li key={i} className="reveal flex items-center gap-3 rounded-2xl p-2 sm:p-3" style={delay(i * 90)}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-100 to-gold-300 text-brand-900 sm:size-11">
                <Icon d={h.icon} className="size-5" />
              </span>
              <span className="text-sm font-semibold leading-snug text-ink sm:text-base">{h.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------------ our samaj */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="reveal relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm ring-1 ring-brand-100 sm:p-10">
          <img
            src={IMG.mandala}
            alt=""
            aria-hidden="true"
            className="animate-spin-slow pointer-events-none absolute -right-24 -top-24 w-72 opacity-15 sm:w-96"
          />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-brand-900 sm:text-3xl">{t('landing.samaj.title')}</h2>
            <p className="mt-3 text-muted sm:text-lg">{t('landing.samaj.body')}</p>
            <ul className="mt-6 space-y-3">
              {samajPoints.map((p, i) => (
                <li key={i} className="reveal flex items-start gap-3" style={delay(150 + i * 120)}>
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

      {/* ------------------------------------------------------------ trust / features */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:pb-16">
        <SectionTitle>{t('landing.trust.title')}</SectionTitle>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {trust.map((item, i) => (
            <div
              key={i}
              className="reveal group relative flex gap-4 overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-gold-300 sm:block sm:p-6"
              style={delay((i % 3) * 110)}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand-700 to-gold-400 transition-transform duration-500 group-hover:scale-x-100"
              />
              <div className="inline-flex h-fit shrink-0 rounded-xl bg-brand-50 p-3 text-brand-800 transition-colors duration-300 group-hover:bg-brand-800 group-hover:text-gold-300 sm:mb-4">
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

      {/* ------------------------------------------------------------ privacy demo */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 py-14 text-white sm:py-20">
        <img
          src={IMG.mandala}
          alt=""
          aria-hidden="true"
          className="animate-spin-slow pointer-events-none absolute -right-32 top-10 w-[28rem] opacity-[0.06]"
        />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="reveal mx-auto mb-10 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-gold-300">{t('landing.privacyDemo.eyebrow')}</span>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{t('landing.privacyDemo.title')}</h2>
            <p className="mt-3 text-brand-100 sm:text-lg">{t('landing.privacyDemo.body')}</p>
          </div>
          <PrivacyDemo />
        </div>
      </section>

      {/* ------------------------------------------------------------ how it works */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle>{t('landing.how.title')}</SectionTitle>
          <ol className="relative mt-8 grid gap-6 sm:mt-10 md:grid-cols-3 md:gap-8">
            {/* dotted path joining the steps on wide screens */}
            <span aria-hidden="true" className="absolute left-[17%] right-[17%] top-12 hidden border-t-2 border-dashed border-gold-300 md:block" />
            {steps.map((s, i) => (
              <li key={s.n} className="reveal relative flex items-center gap-4 md:flex-col md:text-center" style={delay(i * 160)}>
                <div className="relative shrink-0 rounded-full bg-white p-1 transition-transform duration-300 hover:scale-105">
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

      {/* ------------------------------------------------------------ faq */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <SectionTitle>{t('landing.faq.title')}</SectionTitle>
        <Faq />
      </section>

      {/* ------------------------------------------------------------ final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:pb-16">
        <div className="reveal relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 to-brand-900 text-center text-white shadow-2xl">
          <Toran />
          <Petals />
          <img
            src={IMG.mandala}
            alt=""
            aria-hidden="true"
            className="animate-spin-slow pointer-events-none absolute -bottom-40 left-1/2 -ml-40 w-80 opacity-10"
          />
          <div className="relative px-6 pb-10 pt-6 sm:pb-12">
            <Diya className="mx-auto h-10" />
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{t('landing.finalCtaTitle')}</h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-100">{t('landing.finalCtaBody')}</p>
            <Link
              to="/register"
              className="shimmer relative mt-6 inline-flex h-12 w-full items-center justify-center overflow-hidden rounded-xl bg-gold-400 px-7 text-lg font-semibold text-brand-950 transition-transform hover:-translate-y-0.5 hover:bg-gold-300 sm:w-auto"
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
