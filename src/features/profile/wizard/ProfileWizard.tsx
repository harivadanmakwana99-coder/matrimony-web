import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ProfileStep } from '@/shared';
import { useMyProfile } from '../profileApi';
import { BasicStep } from './BasicStep';
import { CareerStep } from './CareerStep';
import { MediaStep } from './MediaStep';
import { PersonalStep } from './PersonalStep';
import { PreferencesStep } from './PreferencesStep';
import { Stepper } from './Stepper';
import { nextStep, prevStep, resolveStep } from './steps';

const STEP_COMPONENTS = {
  basic: BasicStep,
  career: CareerStep,
  personal: PersonalStep,
  preferences: PreferencesStep,
  media: MediaStep,
} as const;

export function ProfileWizard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: profile, isPending, error, refetch, isRefetching } = useMyProfile();
  const [savedMessage, setSavedMessage] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const step = profile ? resolveStep(params.get('step'), profile.completion) : 'basic';

  // Keep focus/scroll sensible when switching steps.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    top.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, [step]);

  if (isPending) {
    return (
      <div className="space-y-4" role="status" aria-label={t('common.loading')}>
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  if (error || !profile) return <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />;

  const goTo = (s: ProfileStep) => {
    setSavedMessage(false);
    setParams({ step: s });
  };
  const onSaved = () => {
    const next = nextStep(step);
    if (next) {
      setParams({ step: next });
      setSavedMessage(true);
    } else {
      navigate('/profile');
    }
  };
  const back = prevStep(step);
  const StepComponent = STEP_COMPONENTS[step];

  return (
    <div ref={top} className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Card className="space-y-4 p-4 sm:p-5">
          <ProgressBar value={profile.completion.percent} label={t('wizard.progress')} />
          <Stepper current={step} completion={profile.completion} onSelect={goTo} />
        </Card>
        {profile.completion.isSearchable ? (
          <Alert tone="success">{t('wizard.searchable')}</Alert>
        ) : (
          <Alert tone="info">{t('wizard.notSearchable')}</Alert>
        )}
        <Link to="/profile" className="inline-block text-sm font-semibold text-brand-800 hover:underline">
          {t('wizard.viewMyProfile')} →
        </Link>
      </aside>
      <div className="min-w-0 space-y-4">
        {!profile.completion.steps.basic && step === 'basic' && <Alert tone="info">{t('wizard.basicFirst')}</Alert>}
        {savedMessage && <Alert tone="success">{t('wizard.saved')}</Alert>}
        <StepComponent
          key={step}
          profile={profile}
          onSaved={onSaved}
          onBack={back ? () => goTo(back) : undefined}
        />
      </div>
    </div>
  );
}
