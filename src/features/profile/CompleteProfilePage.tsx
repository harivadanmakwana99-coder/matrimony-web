import { useTranslation } from 'react-i18next';
import { isFullyVerified, useAuth } from '@/features/auth/AuthProvider';
import { EmailVerificationCard } from '@/features/verification/EmailVerificationCard';
import { PhoneVerificationCard } from '@/features/verification/PhoneVerificationCard';
import { PROFILE_STEPS } from '@/shared';
import { ProfileWizard } from './wizard/ProfileWizard';

/**
 * Landing page after registration: account verification first (email + mobile),
 * then the 5-step profile wizard (`?step=basic|career|personal|preferences|media`).
 */
export function CompleteProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const verified = isFullyVerified(user);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-brand-900">
          {verified ? t('profile.completeTitle') : t('verification.title')}
        </h1>
        <p className="mt-1 text-muted">{verified ? t('profile.completeSubtitle') : t('verification.subtitle')}</p>
      </header>

      {verified ? (
        <ProfileWizard />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <EmailVerificationCard />
            <PhoneVerificationCard />
          </div>
          <aside className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-100" aria-label={t('profile.completeTitle')}>
            <h2 className="mb-4 font-bold">{t('profile.completeTitle')}</h2>
            <ol className="space-y-3">
              {PROFILE_STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-3 text-muted">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-800">
                    {i + 1}
                  </span>
                  {t(`profile.steps.${s}`)}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">{t('wizard.afterVerification')}</p>
          </aside>
        </div>
      )}
    </div>
  );
}
