import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CheckboxGroup } from '@/components/ui/CheckboxGroup';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { TextField } from '@/components/ui/TextField';
import { useEnumOptions } from '@/lib/enums';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { GOLS, FAMILY_TYPES, LANGUAGES_SPOKEN, LIMITS, personalSchema, RELIGIONS, type PersonalInput } from '@/shared';
import { profileApi, useApplyProfile } from '../profileApi';
import type { StepProps } from './BasicStep';
import { personalDefaults } from './formDefaults';
import { FieldGrid, SectionHeading, StepForm } from './StepForm';

export function PersonalStep({ profile, onSaved, onBack }: StepProps) {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const applyProfile = useApplyProfile();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<PersonalInput>({ resolver: zodResolver(personalSchema), mode: 'onTouched', defaultValues: personalDefaults(profile) });
  const save = useMutation({ mutationFn: profileApi.savePersonal, onSuccess: applyProfile });
  const languageOptions = useEnumOptions('SpokenLanguage', LANGUAGES_SPOKEN);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await save.mutateAsync(values);
      onSaved();
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  const aboutLength = (watch('aboutMe') ?? '').trim().length;

  return (
    <StepForm
      title={t('profile.steps.personal')}
      description={t('wizard.personalIntro')}
      onSubmit={onSubmit}
      onBack={onBack}
      saving={save.isPending}
      error={formError}
    >
      <FieldGrid>
        <Select
          label={t('profile.fields.religion')} required
          placeholder={t('common.select')}
          options={useEnumOptions('Religion', RELIGIONS)}
          error={errors.religion?.message}
          {...register('religion')}
        />
        <Select
          label={t('profile.fields.gol')}
          required
          placeholder={t('common.select')}
          options={useEnumOptions('Gol', GOLS)}
          error={errors.gol?.message}
          {...register('gol')}
        />
        <TextField
          label={t('profile.fields.community')}
          hint={t('profile.fields.communityHint')}
          error={errors.community?.message}
          {...register('community')}
        />
        <Select
          label={t('profile.fields.motherTongue')} required
          placeholder={t('common.select')}
          options={languageOptions}
          error={errors.motherTongue?.message}
          {...register('motherTongue')}
        />
        <TextField label={t('profile.fields.nativePlace')} error={errors.nativePlace?.message} {...register('nativePlace')} />
      </FieldGrid>
      <Controller
        control={control}
        name="languagesKnown"
        render={({ field }) => (
          <CheckboxGroup
            label={t('profile.fields.languagesKnown')}
            options={languageOptions}
            value={field.value ?? []}
            onChange={field.onChange}
            error={errors.languagesKnown?.message}
          />
        )}
      />

      <SectionHeading>{t('profile.sections.family')}</SectionHeading>
      <FieldGrid>
        <Select
          label={t('profile.fields.familyType')} required
          placeholder={t('common.select')}
          options={useEnumOptions('FamilyType', FAMILY_TYPES)}
          error={errors.familyType?.message}
          {...register('familyType')}
        />
        <TextField label={t('profile.fields.siblings')} hint={t('profile.fields.siblingsHint')} error={errors.siblings?.message} {...register('siblings')} />
        <TextField label={t('profile.fields.fatherOccupation')} error={errors.fatherOccupation?.message} {...register('fatherOccupation')} />
        <TextField label={t('profile.fields.motherOccupation')} error={errors.motherOccupation?.message} {...register('motherOccupation')} />
      </FieldGrid>
      <Textarea
        label={t('profile.fields.familyDetails')}
        rows={3}
        maxLength={LIMITS.longText.max}
        error={errors.familyDetails?.message}
        {...register('familyDetails')}
      />

      <SectionHeading>{t('profile.sections.about')}</SectionHeading>
      <Textarea
        label={t('profile.fields.aboutMe')} required
        rows={6}
        maxLength={LIMITS.aboutMe.max}
        error={errors.aboutMe?.message}
        hint={t('profile.fields.aboutMeHint', { chars: aboutLength, max: LIMITS.aboutMe.max })}
        {...register('aboutMe')}
      />
    </StepForm>
  );
}
