import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ApiError } from './apiClient';

/** Translate any thrown error into a user-facing message in the current language. */
export function useErrorMessage() {
  const { t } = useTranslation();
  return (err: unknown): string => {
    const code = err instanceof ApiError ? err.code : 'INTERNAL_ERROR';
    return t(`errors.${code}`, { defaultValue: t('errors.INTERNAL_ERROR') });
  };
}

/** Push server-side field validation errors into react-hook-form. Returns true if any were applied. */
export function applyServerFieldErrors<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>): boolean {
  if (!(err instanceof ApiError) || err.code !== 'VALIDATION_ERROR' || err.details.length === 0) return false;
  err.details.forEach((d) => setError(d.path as Path<T>, { type: 'server', message: d.message }));
  return true;
}
