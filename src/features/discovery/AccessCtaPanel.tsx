import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog';
import { Textarea } from '@/components/ui/Textarea';
import { useErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { createAccessRequestSchema, LIMITS, type PublicProfileDto } from '@/shared';
import { requestsApi, useInvalidateRequests, useRequestAction } from '@/features/requests/requestsApi';
import { accessCtaState } from './accessCta';

export function AccessCtaPanel({ profile }: { profile: PublicProfileDto }) {
  const { t, i18n } = useTranslation();
  const toMessage = useErrorMessage();
  const invalidate = useInvalidateRequests();
  const cta = accessCtaState(profile.access, profile.hasBiodata);
  const [requestOpen, setRequestOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const create = useMutation({ mutationFn: requestsApi.create, onSuccess: () => invalidate(profile.userId) });
  const action = useRequestAction();

  const sendRequest = async () => {
    setError(null);
    const parsed = createAccessRequestSchema.safeParse({ ownerId: profile.userId, message });
    if (!parsed.success) {
      setMessageError(parsed.error.issues[0]?.message);
      return;
    }
    try {
      await create.mutateAsync({ ownerId: profile.userId, message: message.trim() || null });
      setRequestOpen(false);
      setMessage('');
      setSuccess(t('access.requestSent'));
    } catch (err) {
      setRequestOpen(false);
      setError(toMessage(err));
    }
  };

  const cancelRequest = async (requestId: string) => {
    setError(null);
    try {
      await action.mutateAsync({ id: requestId, action: 'cancel', counterpartId: profile.userId });
      setCancelOpen(false);
      setSuccess(t('access.requestCancelled'));
    } catch (err) {
      setCancelOpen(false);
      setError(toMessage(err));
    }
  };

  const lang = i18n.resolvedLanguage ?? 'gu';
  const linkBtn = 'inline-flex h-11 items-center justify-center rounded-xl px-5 font-semibold';

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold">{t('access.title')}</h2>
      {success && <Alert tone="success">{success}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      {cta.kind === 'approved' && (
        <>
          <p className="text-muted">{t('access.approvedBody')}</p>
          <Link to={`/biodata/${encodeURIComponent(profile.userId)}`} className={`${linkBtn} bg-brand-800 text-white hover:bg-brand-900`}>
            {t('access.viewBiodata')}
          </Link>
        </>
      )}

      {cta.kind === 'pending' && (
        <>
          <Alert tone="info">{t('access.pendingBody')}</Alert>
          {cta.requestId && (
            <Button variant="secondary" onClick={() => setCancelOpen(true)}>
              {t('access.cancelRequest')}
            </Button>
          )}
          <ConfirmDialog
            open={cancelOpen}
            onClose={() => setCancelOpen(false)}
            onConfirm={() => cta.requestId && void cancelRequest(cta.requestId)}
            loading={action.isPending}
            title={t('access.cancelTitle')}
            body={t('access.cancelBody', { name: profile.displayName })}
            confirmLabel={t('access.cancelRequest')}
          />
        </>
      )}

      {cta.kind === 'noBiodata' && <p className="text-muted">{t('access.noBiodata')}</p>}

      {cta.kind === 'blocked' && (
        <Alert tone="warning">
          {t(`errors.${cta.reason ?? 'FORBIDDEN'}`)}
          {cta.reason === 'REQUEST_COOLDOWN' && cta.retryAfter && (
            <> {t('access.retryAfter', { date: formatDate(cta.retryAfter, lang) })}</>
          )}
        </Alert>
      )}

      {cta.kind === 'request' && (
        <>
          <p className="text-muted">{t('access.requestBody')}</p>
          <Button onClick={() => setRequestOpen(true)} aria-haspopup="dialog">
            {t('access.request')}
          </Button>
          <Dialog
            open={requestOpen}
            onClose={() => setRequestOpen(false)}
            title={t('access.requestTitle', { name: profile.displayName })}
            description={t('access.requestDialogBody')}
            footer={
              <>
                <Button variant="secondary" onClick={() => setRequestOpen(false)} disabled={create.isPending}>
                  {t('common.cancel')}
                </Button>
                <Button onClick={() => void sendRequest()} loading={create.isPending}>
                  {t('access.send')}
                </Button>
              </>
            }
          >
            <Textarea
              label={t('access.messageLabel')}
              hint={t('access.messageHint', { max: LIMITS.requestMessage.max })}
              maxLength={LIMITS.requestMessage.max}
              value={message}
              error={messageError}
              onChange={(e) => {
                setMessage(e.target.value);
                setMessageError(undefined);
              }}
              data-autofocus
            />
          </Dialog>
        </>
      )}
    </div>
  );
}
