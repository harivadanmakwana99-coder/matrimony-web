import { useTranslation } from 'react-i18next';
import { useErrorMessage } from '@/lib/errors';
import { Alert } from './Alert';
import { Button } from './Button';

/** Inline error with an optional retry button. */
export function ErrorState({ error, onRetry, retrying }: { error: unknown; onRetry?: () => void; retrying?: boolean }) {
  const { t } = useTranslation();
  const toMessage = useErrorMessage();
  return (
    <Alert tone="error" className="flex flex-wrap items-center justify-between gap-3">
      <span>{toMessage(error)}</span>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} loading={retrying} className="h-9 px-4 text-sm">
          {t('common.tryAgain')}
        </Button>
      )}
    </Alert>
  );
}
