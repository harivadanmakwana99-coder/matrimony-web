import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MobileField } from '@/components/ui/MobileField';
import { PasswordField, TextField } from '@/components/ui/TextField';
import { currentLanguage } from '@/i18n';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { registerSchema, type RegisterInput } from '@/shared';
import { useAuth } from '../AuthProvider';

export function RegisterPage() {
  const { t } = useTranslation();
  const { register: registerAccount } = useAuth();
  const toMessage = useErrorMessage();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      preferredLanguage: currentLanguage(),
      acceptTerms: false as unknown as true,
    },
  });

  // On success the session is set and <GuestOnly> redirects to /complete-profile.
  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await registerAccount({ ...values, preferredLanguage: currentLanguage() });
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  return (
    <Card>
      <h1 className="font-display text-3xl font-bold text-brand-900">{t('auth.registerTitle')}</h1>
      <p className="mt-1 text-muted">{t('auth.registerSubtitle')}</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField
          label={t('auth.fullName')}
          autoComplete="name"
          placeholder={t('auth.fullNamePlaceholder')}
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextField
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          placeholder={t('auth.emailPlaceholder')}
          error={errors.email?.message}
          {...register('email')}
        />
        <Controller
          control={control}
          name="mobile"
          render={({ field }) => (
            <MobileField
              label={t('auth.mobile')}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.mobile?.message}
              hint={t('auth.mobileHint')}
            />
          )}
        />
        <PasswordField
          label={t('auth.password')}
          autoComplete="new-password"
          hint={t('auth.passwordHint')}
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          label={t('auth.confirmPassword')}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <div>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-5 shrink-0 rounded accent-brand-800"
              aria-invalid={!!errors.acceptTerms || undefined}
              {...register('acceptTerms')}
            />
            <span>{t('auth.acceptTerms')}</span>
          </label>
          {errors.acceptTerms?.message && (
            <p className="mt-1 text-sm text-red-700">{t(errors.acceptTerms.message)}</p>
          )}
        </div>
        <Button type="submit" fullWidth loading={isSubmitting}>
          {t('common.registerFree')}
        </Button>
      </form>

      <p className="mt-6 text-center text-muted">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="font-semibold text-brand-800 hover:underline">
          {t('common.login')}
        </Link>
      </p>
    </Card>
  );
}
