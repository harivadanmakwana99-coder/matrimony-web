import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CheckboxGroup } from '@/components/ui/CheckboxGroup';
import { Select } from '@/components/ui/Select';
import { TagInput } from '@/components/ui/TagInput';
import { Textarea } from '@/components/ui/Textarea';
import { TextField } from '@/components/ui/TextField';
import { useEnumOptions } from '@/lib/enums';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { formatHeight } from '@/lib/format';
import {
  EDUCATION_LEVELS,
  LIMITS,
  MARITAL_STATUSES,
  preferencesSchema,
  PROFESSIONS,
  RELIGIONS,
  type PreferencesInput,
} from '@/shared';
import { profileApi, useApplyProfile } from '../profileApi';
import type { StepProps } from './BasicStep';
import { heightOptionValues, preferencesDefaults } from './formDefaults';
import { FieldGrid, SectionHeading, StepForm } from './StepForm';

const toNullableNumber = (v: unknown) => (v === '' || v == null ? null : Number(v));
const toNumber = (v: unknown) => (v === '' || v == null ? Number.NaN : Number(v));

export function PreferencesStep({ profile, onSaved, onBack }: StepProps) {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const applyProfile = useApplyProfile();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PreferencesInput>({
    resolver: zodResolver(preferencesSchema),
    mode: 'onTouched',
    defaultValues: preferencesDefaults(profile),
  });
  const save = useMutation({ mutationFn: profileApi.savePreferences, onSuccess: applyProfile });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await save.mutateAsync(values);
      onSaved();
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  const heights = heightOptionValues().map((cm) => ({ value: String(cm), label: formatHeight(cm) }));
  const p = profile.preferences;
  const heightsWith = (extra?: number | null) =>
    extra ? heightOptionValues(extra).map((cm) => ({ value: String(cm), label: formatHeight(cm) })) : heights;

  const educationOptions = useEnumOptions('EducationLevel', EDUCATION_LEVELS);
  const professionOptions = useEnumOptions('Profession', PROFESSIONS);
  const maritalOptions = useEnumOptions('MaritalStatus', MARITAL_STATUSES);
  const religionOptions = useEnumOptions('Religion', RELIGIONS);

  return (
    <StepForm
      title={t('profile.steps.preferences')}
      description={t('wizard.preferencesIntro')}
      onSubmit={onSubmit}
      onBack={onBack}
      saving={save.isPending}
      error={formError}
    >
      <FieldGrid>
        <TextField
          label={t('profile.fields.ageMin')} required
          type="number"
          inputMode="numeric"
          min={18}
          max={LIMITS.maxAge}
          error={errors.ageMin?.message}
          {...register('ageMin', { setValueAs: toNumber })}
        />
        <TextField
          label={t('profile.fields.ageMax')} required
          type="number"
          inputMode="numeric"
          min={18}
          max={LIMITS.maxAge}
          error={errors.ageMax?.message}
          {...register('ageMax', { setValueAs: toNumber })}
        />
        <Select
          label={t('profile.fields.heightMin')}
          placeholder={t('common.any')}
          options={heightsWith(p?.heightMinCm)}
          error={errors.heightMinCm?.message}
          {...register('heightMinCm', { setValueAs: toNullableNumber })}
        />
        <Select
          label={t('profile.fields.heightMax')}
          placeholder={t('common.any')}
          options={heightsWith(p?.heightMaxCm)}
          error={errors.heightMaxCm?.message}
          {...register('heightMaxCm', { setValueAs: toNullableNumber })}
        />
      </FieldGrid>
      <p className="text-sm text-muted">{t('wizard.multiSelectHint')}</p>
      {(
        [
          ['educations', 'profile.fields.prefEducations', educationOptions],
          ['professions', 'profile.fields.prefProfessions', professionOptions],
          ['maritalStatuses', 'profile.fields.prefMaritalStatuses', maritalOptions],
          ['religions', 'profile.fields.prefReligions', religionOptions],
        ] as const
      ).map(([name, labelKey, options]) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field }) => (
            <CheckboxGroup
              label={t(labelKey)}
              options={options}
              value={(field.value as string[] | undefined) ?? []}
              onChange={field.onChange}
              error={errors[name]?.message}
            />
          )}
        />
      ))}
      <Controller
        control={control}
        name="locations"
        render={({ field }) => (
          <TagInput
            label={t('profile.fields.prefLocations')}
            hint={t('profile.fields.prefLocationsHint', { max: 10 })}
            placeholder={t('profile.fields.prefLocationsPlaceholder')}
            value={field.value ?? []}
            onChange={field.onChange}
            max={10}
            error={errors.locations?.message}
          />
        )}
      />

      <SectionHeading>{t('profile.sections.goals')}</SectionHeading>
      <Textarea label={t('profile.fields.partnerExpectations')} rows={3} maxLength={LIMITS.longText.max} error={errors.partnerExpectations?.message} {...register('partnerExpectations')} />
      <Textarea label={t('profile.fields.lifeGoals')} rows={3} maxLength={LIMITS.longText.max} error={errors.lifeGoals?.message} {...register('lifeGoals')} />
      <Textarea label={t('profile.fields.marriageExpectations')} rows={3} maxLength={LIMITS.longText.max} error={errors.marriageExpectations?.message} {...register('marriageExpectations')} />
      <Textarea label={t('profile.fields.additionalPreferences')} rows={3} maxLength={LIMITS.longText.max} error={errors.additionalPreferences?.message} {...register('additionalPreferences')} />
    </StepForm>
  );
}
