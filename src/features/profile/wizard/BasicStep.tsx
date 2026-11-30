import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Select } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { useEnumOptions } from '@/lib/enums';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { formatHeight } from '@/lib/format';
import {
  ageFromDob,
  basicInfoSchema,
  GENDERS,
  MARITAL_STATUSES,
  PROFILE_CREATED_BY,
  type BasicInfoInput,
  type MyProfileDto,
} from '@/shared';
import { profileApi, useApplyProfile } from '../profileApi';
import { basicDefaults, heightOptionValues } from './formDefaults';
import { FieldGrid, SectionHeading, StepForm } from './StepForm';

export interface StepProps {
  profile: MyProfileDto;
  onSaved: () => void;
  onBack?: () => void;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

export function BasicStep({ profile, onSaved }: StepProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const toMessage = useErrorMessage();
  const applyProfile = useApplyProfile();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<BasicInfoInput>({
    resolver: zodResolver(basicInfoSchema),
    mode: 'onTouched',
    defaultValues: basicDefaults(profile, user?.fullName ?? ''),
  });

  const save = useMutation({ mutationFn: profileApi.saveBasic, onSuccess: applyProfile });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await save.mutateAsync(values);
      onSaved();
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  const dob = watch('dateOfBirth');
  const age = typeof dob === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dob) ? ageFromDob(dob) : null;

  const genderOptions = useEnumOptions('Gender', GENDERS);
  const maritalOptions = useEnumOptions('MaritalStatus', MARITAL_STATUSES);
  const createdByOptions = useEnumOptions('ProfileCreatedBy', PROFILE_CREATED_BY);
  const heightOptions = heightOptionValues(profile.basic?.heightCm).map((cm) => ({ value: String(cm), label: formatHeight(cm) }));

  return (
    <StepForm
      title={t('profile.steps.basic')}
      description={t('wizard.basicIntro')}
      onSubmit={onSubmit}
      saving={save.isPending}
      error={formError}
    >
      <FieldGrid>
        <TextField label={t('profile.fields.fullName')} required autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <TextField
          label={t('profile.fields.displayName')}
          hint={t('profile.fields.displayNameHint')}
          error={errors.displayName?.message}
          {...register('displayName')}
        />
        <Select
          label={t('profile.fields.gender')} required
          placeholder={t('common.select')}
          options={genderOptions}
          error={errors.gender?.message}
          {...register('gender')}
        />
        <div>
          <TextField
            label={t('profile.fields.dateOfBirth')} required
            type="date"
            max={todayIso()}
            error={errors.dateOfBirth?.message}
            hint={age !== null && age >= 0 ? t('profile.ageYears', { age }) : undefined}
            {...register('dateOfBirth')}
          />
        </div>
        <Select
          label={t('profile.fields.height')} required
          placeholder={t('common.select')}
          options={heightOptions}
          error={errors.heightCm?.message}
          {...register('heightCm', { setValueAs: (v: unknown) => (v === '' || v == null ? Number.NaN : Number(v)) })}
        />
        <Select
          label={t('profile.fields.maritalStatus')} required
          placeholder={t('common.select')}
          options={maritalOptions}
          error={errors.maritalStatus?.message}
          {...register('maritalStatus')}
        />
        <Select
          label={t('profile.fields.profileCreatedBy')} required
          placeholder={t('common.select')}
          options={createdByOptions}
          error={errors.profileCreatedBy?.message}
          {...register('profileCreatedBy')}
        />
      </FieldGrid>

      <SectionHeading>{t('profile.sections.location')}</SectionHeading>
      <FieldGrid>
        <TextField label={t('profile.fields.city')} required autoComplete="address-level2" error={errors.city?.message} {...register('city')} />
        <TextField label={t('profile.fields.state')} required autoComplete="address-level1" error={errors.state?.message} {...register('state')} />
        <TextField label={t('profile.fields.country')} required autoComplete="country-name" error={errors.country?.message} {...register('country')} />
      </FieldGrid>

      <SectionHeading>{t('profile.sections.account')}</SectionHeading>
      <p className="text-sm text-muted">{t('wizard.accountReadOnly')}</p>
      <FieldGrid>
        <TextField
          label={t('auth.email')}
          required
          value={profile.account.email}
          readOnly
          disabled
          hint={`✓ ${t('wizard.accountVerified')}`}
          className="bg-brand-50/50"
        />
        <TextField
          label={t('auth.mobile')}
          required
          value={profile.account.mobile}
          readOnly
          disabled
          dir="ltr"
          hint={`✓ ${t('wizard.accountVerified')}`}
          className="bg-brand-50/50"
        />
      </FieldGrid>
    </StepForm>
  );
}
