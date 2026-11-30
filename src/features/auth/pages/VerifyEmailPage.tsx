import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { useErrorMessage } from '@/lib/errors';
import { useAuth } from '../AuthProvider';
import { authApi } from '../authApi';
import { useUrlToken } from '../useUrlToken';

export function VerifyEmailPage() {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const token = useUrlToken();
  const { status, reloadUser } = useAuth();
  const mutation = useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: () => {
      if (status === 'authenticated') void reloadUser();
    },
  });

  // Tokens are single-use: guard against React StrictMode double-invoking effects.
  const fired = useRef(false);
  useEffect(() => {
    if (token && !fired.current) {
      fired.current = true;
      mutation.mutate(token);
    }
  }, [token, mutation]);

  return (
    <Card className="text-center">
      <h1 className="font-display text-3xl font-bold text-brand-900">{t('auth.verifyEmailTitle')}</h1>
      <div className="mt-6">
        {!token ? (
          <Alert tone="error">{t('errors.INVALID_OR_EXPIRED_TOKEN')}</Alert>
        ) : mutation.isPending || mutation.isIdle ? (
          <div className="flex flex-col items-center gap-3 text-brand-800" role="status">
            <Spinner className="size-8" />
            <p>{t('auth.verifyingEmail')}</p>
          </div>
        ) : mutation.isSuccess ? (
          <Alert tone="success">{t('auth.emailVerifiedSuccess')}</Alert>
        ) : (
          <Alert tone="error">{toMessage(mutation.error)}</Alert>
        )}
      </div>
      <div className="mt-6">
        <Link
          to={status === 'authenticated' ? '/complete-profile' : '/login'}
          className="font-semibold text-brand-800 hover:underline"
        >
          {status === 'authenticated' ? t('auth.goToProfile') : t('common.login')}
        </Link>
      </div>
    </Card>
  );
}
