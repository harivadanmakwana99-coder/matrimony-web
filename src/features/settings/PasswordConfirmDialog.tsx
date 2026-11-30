import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { PasswordField } from '@/components/ui/TextField';
import { ApiError } from '@/lib/apiClient';
import { useErrorMessage } from '@/lib/errors';
import { confirmPasswordSchema } from '@/shared';

interface PasswordConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: (password: string) => Promise<void>;
}

/** Re-authentication before destructive account actions. */
export function PasswordConfirmDialog({ open, onClose, title, body, confirmLabel, danger, onConfirm }: PasswordConfirmDialogProps) {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const close = () => {
    if (loading) return;
    setPassword('');
    setFieldError(undefined);
    setError(null);
    onClose();
  };

  const submit = async () => {
    setError(null);
    const parsed = confirmPasswordSchema.safeParse({ password });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message);
      return;
    }
    setLoading(true);
    try {
      await onConfirm(password);
      setPassword('');
    } catch (err) {
      if (err instanceof ApiError && (err.code === 'INVALID_CREDENTIALS' || err.code === 'WRONG_CURRENT_PASSWORD')) {
        setFieldError(`errors.${err.code}`);
      } else setError(toMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title={title}
      description={body}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="password-confirm-form" loading={loading} className={danger ? 'bg-red-700 hover:bg-red-800' : undefined}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <form
        id="password-confirm-form"
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {error && <Alert tone="error">{error}</Alert>}
        <PasswordField
          label={t('settings.confirmPasswordLabel')}
          autoComplete="current-password"
          value={password}
          error={fieldError}
          onChange={(e) => {
            setPassword(e.target.value);
            setFieldError(undefined);
          }}
          data-autofocus
        />
      </form>
    </Dialog>
  );
}
