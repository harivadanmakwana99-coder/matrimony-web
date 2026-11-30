import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PasswordField } from '@/components/ui/TextField';
import { useErrorMessage } from '@/lib/errors';
import { resetPasswordSchema, type ResetPasswordInput } from '@/shared';
import { authApi } from '../authApi';
import { useUrlToken } from '../useUrlToken';

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const token = useUrlToken();
  const mutation = useMutation({ mutationFn: authApi.resetPassword });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: token ?? '', password: '', confirmPassword: '' },
  });

  return (
    <Card>
      <h1 className="font-display text-3xl font-bold text-brand-900">{t('auth.resetTitle')}</h1>

      {!token ? (
        <Alert tone="error" className="mt-6">
          {t('auth.resetMissingToken')}
        </Alert>
      ) : mutation.isSuccess ? (
        <Alert tone="success" className="mt-6">
          {t('auth.resetSuccess')}
        </Alert>
      ) : (
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="mt-6 space-y-5">
          {mutation.isError && <Alert tone="error">{toMessage(mutation.error)}</Alert>}
          {errors.token?.message && <Alert tone="error">{t(errors.token.message)}</Alert>}
          <PasswordField
            label={t('auth.newPassword')}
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
          <Button type="submit" fullWidth loading={mutation.isPending}>
            {t('auth.resetSubmit')}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center">
        <Link to={token && !mutation.isSuccess ? '/forgot-password' : '/login'} className="font-semibold text-brand-800 hover:underline">
          {token && !mutation.isSuccess ? t('auth.forgotPassword') : t('auth.backToLogin')}
        </Link>
      </p>
    </Card>
  );
}
