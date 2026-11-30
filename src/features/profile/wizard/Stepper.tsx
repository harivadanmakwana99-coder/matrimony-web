import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { PROFILE_STEPS, type ProfileCompletionDto, type ProfileStep } from '@/shared';
import { isStepAvailable } from './steps';

interface StepperProps {
  current: ProfileStep;
  completion: ProfileCompletionDto;
  onSelect: (step: ProfileStep) => void;
}

export function Stepper({ current, completion, onSelect }: StepperProps) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('wizard.stepsLabel')}>
      <ol className="relative flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible">
        {PROFILE_STEPS.map((s, i) => {
          const done = completion.steps[s];
          const active = s === current;
          const available = isStepAvailable(s, completion);
          return (
            <li key={s} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelect(s)}
                disabled={!available}
                aria-current={active ? 'step' : undefined}
                className={clsx(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors',
                  active ? 'bg-brand-50 text-brand-900 ring-1 ring-brand-200' : 'text-ink hover:bg-brand-50/60',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                    done ? 'bg-emerald-600 text-white' : active ? 'bg-brand-800 text-white' : 'bg-brand-50 text-brand-800',
                  )}
                >
                  {done ? '✓' : i + 1}
                </span>
                <span className="whitespace-nowrap font-medium lg:whitespace-normal">
                  {t(`profile.steps.${s}`)}
                  <span className="sr-only">
                    {' — '}
                    {done ? t('wizard.stepDone') : available ? t('wizard.stepTodo') : t('wizard.stepLocked')}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
