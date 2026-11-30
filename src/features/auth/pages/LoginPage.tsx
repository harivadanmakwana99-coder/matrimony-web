import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PasswordField, TextField } from '@/components/ui/TextField';
import { applyServerFieldErrors, useErrorMessage } from '@/lib/errors';
import { loginSchema, type LoginInput } from '@/shared';
import { useAuth } from '../AuthProvider';

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const toMessage = useErrorMessage();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  // On success the <GuestOnly> guard redirects (to `from`, verification, or dashboard).
  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login(values);
    } catch (err) {
      if (!applyServerFieldErrors(err, setError)) setFormError(toMessage(err));
    }
  });

  return (
    <Card>
      <h1 className="font-display text-3xl font-bold text-brand-900">{t('auth.loginTitle')}</h1>
      <p className="mt-1 text-muted">{t('auth.loginSubtitle')}</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          placeholder={t('auth.emailPlaceholder')}
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="space-y-2">
          <PasswordField
            label={t('auth.password')}
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm font-medium text-brand-800 hover:underline">
              {t('auth.forgotPassword')}
            </Link>
          </div>
        </div>
        <Button type="submit" fullWidth loading={isSubmitting}>
          {t('common.login')}
        </Button>
      </form>

      <p className="mt-6 text-center text-muted">
        {t('auth.noAccount')}{' '}
        <Link to="/register" className="font-semibold text-brand-800 hover:underline">
          {t('common.registerFree')}
        </Link>
      </p>
    </Card>
  );
}
