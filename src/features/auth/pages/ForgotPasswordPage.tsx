import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/TextField';
import { useErrorMessage } from '@/lib/errors';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/shared';
import { authApi } from '../authApi';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const mutation = useMutation({ mutationFn: authApi.forgotPassword });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });

  return (
    <Card>
      <h1 className="font-display text-3xl font-bold text-brand-900">{t('auth.forgotTitle')}</h1>
      <p className="mt-1 text-muted">{t('auth.forgotSubtitle')}</p>

      {mutation.isSuccess ? (
        <Alert tone="success" className="mt-6">
          {t('auth.forgotSent')}
        </Alert>
      ) : (
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="mt-6 space-y-5">
          {mutation.isError && <Alert tone="error">{toMessage(mutation.error)}</Alert>}
          <TextField
            label={t('auth.email')}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" fullWidth loading={mutation.isPending}>
            {t('auth.sendResetLink')}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center">
        <Link to="/login" className="font-semibold text-brand-800 hover:underline">
          {t('auth.backToLogin')}
        </Link>
      </p>
    </Card>
  );
}
