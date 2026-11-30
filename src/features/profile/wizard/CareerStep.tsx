import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Select } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import { useEnumOptions } from '@/lib/enums';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { careerSchema, EDUCATION_LEVELS, INCOME_RANGES, PROFESSIONS, type CareerInput } from '@/shared';
import { profileApi, useApplyProfile } from '../profileApi';
import type { StepProps } from './BasicStep';
import { careerDefaults } from './formDefaults';
import { FieldGrid, SectionHeading, StepForm } from './StepForm';

export function CareerStep({ profile, onSaved, onBack }: StepProps) {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const applyProfile = useApplyProfile();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CareerInput>({ resolver: zodResolver(careerSchema), mode: 'onTouched', defaultValues: careerDefaults(profile) });
  const save = useMutation({ mutationFn: profileApi.saveCareer, onSuccess: applyProfile });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await save.mutateAsync(values);
      onSaved();
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  return (
    <StepForm
      title={t('profile.steps.career')}
      description={t('wizard.careerIntro')}
      onSubmit={onSubmit}
      onBack={onBack}
      saving={save.isPending}
      error={formError}
    >
      <SectionHeading>{t('profile.sections.education')}</SectionHeading>
      <FieldGrid>
        <Select
          label={t('profile.fields.highestEducation')} required
          placeholder={t('common.select')}
          options={useEnumOptions('EducationLevel', EDUCATION_LEVELS)}
          error={errors.highestEducation?.message}
          {...register('highestEducation')}
        />
        <TextField
          label={t('profile.fields.educationDetails')}
          hint={t('profile.fields.educationDetailsHint')}
          error={errors.educationDetails?.message}
          {...register('educationDetails')}
        />
        <TextField label={t('profile.fields.college')} error={errors.college?.message} {...register('college')} />
      </FieldGrid>
      <SectionHeading>{t('profile.sections.career')}</SectionHeading>
      <FieldGrid>
        <Select
          label={t('profile.fields.profession')} required
          placeholder={t('common.select')}
          options={useEnumOptions('Profession', PROFESSIONS)}
          error={errors.profession?.message}
          {...register('profession')}
        />
        <TextField label={t('profile.fields.jobTitle')} error={errors.jobTitle?.message} {...register('jobTitle')} />
        <TextField label={t('profile.fields.company')} error={errors.company?.message} {...register('company')} />
        <Select
          label={t('profile.fields.annualIncome')} required
          options={useEnumOptions('IncomeRange', INCOME_RANGES)}
          error={errors.annualIncome?.message}
          {...register('annualIncome')}
        />
        <TextField label={t('profile.fields.workLocation')} error={errors.workLocation?.message} {...register('workLocation')} />
      </FieldGrid>
    </StepForm>
  );
}
