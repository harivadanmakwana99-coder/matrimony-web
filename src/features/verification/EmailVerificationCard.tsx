import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/features/auth/authApi';
import { useAuth } from '@/features/auth/AuthProvider';
import { useErrorMessage } from '@/lib/errors';
import { StatusBadge, VerificationCard } from './VerificationCard';

export function EmailVerificationCard() {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const { user, reloadUser } = useAuth();
  const [checkResult, setCheckResult] = useState<'idle' | 'checking' | 'notYet'>('idle');
  const resend = useMutation({ mutationFn: authApi.resendVerificationEmail });

  if (!user) return null;

  const check = async () => {
    setCheckResult('checking');
    const fresh = await reloadUser();
    setCheckResult(fresh?.emailVerified ? 'idle' : 'notYet');
  };

  return (
    <VerificationCard title={t('verification.emailTitle')} badge={<StatusBadge verified={user.emailVerified} />}>
      {user.emailVerified ? (
        <p className="text-muted">{user.email}</p>
      ) : (
        <div className="space-y-4">
          <p className="text-muted">
            {t('verification.emailSentTo', { email: user.email })} {t('verification.emailInstructions')}
          </p>
          {resend.isSuccess && <Alert tone="success">{t('verification.emailResent')}</Alert>}
          {resend.isError && <Alert tone="error">{toMessage(resend.error)}</Alert>}
          {checkResult === 'notYet' && <Alert tone="warning">{t('verification.stillNotVerified')}</Alert>}
          <div className="flex flex-wrap gap-3">
            <Button onClick={check} loading={checkResult === 'checking'}>
              {t('verification.iVerified')}
            </Button>
            <Button variant="secondary" onClick={() => resend.mutate()} loading={resend.isPending} disabled={resend.isSuccess}>
              {t('verification.resendEmail')}
            </Button>
          </div>
        </div>
      )}
    </VerificationCard>
  );
}
