import { PROFILE_STEPS, type ProfileCompletionDto, type ProfileStep } from '@/shared';

export const isProfileStep = (v: unknown): v is ProfileStep =>
  typeof v === 'string' && (PROFILE_STEPS as readonly string[]).includes(v);

/** Every step except `basic` needs the basic step saved first (API: BASIC_INFO_REQUIRED). */
export const isStepAvailable = (step: ProfileStep, completion: ProfileCompletionDto): boolean =>
  step === 'basic' || completion.steps.basic;

export const firstIncompleteStep = (completion: ProfileCompletionDto): ProfileStep =>
  PROFILE_STEPS.find((s) => !completion.steps[s]) ?? 'basic';

/** The step to show for a `?step=` value: falls back to the first incomplete (or basic when locked). */
export function resolveStep(requested: string | null, completion: ProfileCompletionDto): ProfileStep {
  if (isProfileStep(requested)) return isStepAvailable(requested, completion) ? requested : 'basic';
  return firstIncompleteStep(completion);
}

export const nextStep = (step: ProfileStep): ProfileStep | null =>
  PROFILE_STEPS[PROFILE_STEPS.indexOf(step) + 1] ?? null;

export const prevStep = (step: ProfileStep): ProfileStep | null =>
  PROFILE_STEPS[PROFILE_STEPS.indexOf(step) - 1] ?? null;
