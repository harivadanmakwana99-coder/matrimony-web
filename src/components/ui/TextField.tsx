import clsx from 'clsx';
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export const inputClass = (invalid: boolean) =>
  clsx(
    'block h-12 w-full rounded-xl border bg-white px-4 text-base text-ink placeholder:text-muted/60',
    'focus:outline-none focus:ring-2',
    invalid
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-brand-200 focus:border-brand-600 focus:ring-brand-100',
  );

export interface FieldShellProps {
  id: string;
  label: string;
  /** i18n key or plain message */
  error?: string;
  hint?: ReactNode;
  /** Shows a red * after the label (visual cue; the schema still enforces it). */
  required?: boolean;
  children: ReactNode;
}

/** Label + control + hint/error, with correct aria wiring. */
export function FieldShell({ id, label, error, hint, required, children }: FieldShellProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
        {required && (
          <span className="ml-0.5 text-red-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {t(error, { defaultValue: error })}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, id, className, required, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required}>
      <input
        aria-required={required || undefined}
        ref={ref}
        id={fieldId}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        className={clsx(inputClass(!!error), className)}
        {...rest}
      />
    </FieldShell>
  );
});

export const PasswordField = forwardRef<HTMLInputElement, Omit<TextFieldProps, 'type'>>(function PasswordField(
  { label, error, hint, id, required, ...rest },
  ref,
) {
  const { t } = useTranslation();
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required}>
      <div className="relative">
        <input
          ref={ref}
          id={fieldId}
          type={visible ? 'text' : 'password'}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={clsx(inputClass(!!error), 'pr-24')}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-3 text-sm font-medium text-brand-800 hover:bg-brand-50"
          aria-pressed={visible}
        >
          {visible ? t('common.hidePassword') : t('common.showPassword')}
        </button>
      </div>
    </FieldShell>
  );
});
