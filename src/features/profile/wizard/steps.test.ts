import { describe, expect, it } from 'vitest';
import type { ProfileCompletionDto } from '@/shared';
import { firstIncompleteStep, nextStep, prevStep, resolveStep } from './steps';

const completion = (done: Partial<ProfileCompletionDto['steps']>): ProfileCompletionDto => ({
  percent: 0,
  isSearchable: false,
  steps: { basic: false, career: false, personal: false, preferences: false, media: false, ...done },
});

describe('wizard step resolution', () => {
  it('forces the basic step until it is saved', () => {
    expect(resolveStep('career', completion({}))).toBe('basic');
    expect(resolveStep(null, completion({}))).toBe('basic');
  });

  it('honours ?step= once basic is saved', () => {
    expect(resolveStep('preferences', completion({ basic: true }))).toBe('preferences');
  });

  it('falls back to the first incomplete step for missing/unknown values', () => {
    expect(resolveStep('bogus', completion({ basic: true, career: true }))).toBe('personal');
    expect(firstIncompleteStep(completion({ basic: true, career: true, personal: true, preferences: true, media: true }))).toBe('basic');
  });

  it('navigates between steps', () => {
    expect(nextStep('basic')).toBe('career');
    expect(nextStep('media')).toBeNull();
    expect(prevStep('basic')).toBeNull();
  });
});
