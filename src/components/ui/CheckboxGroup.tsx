import clsx from 'clsx';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { SelectOption } from './Select';

interface CheckboxGroupProps {
  label: string;
  options: readonly SelectOption[];
  value: readonly string[];
  onChange: (value: string[]) => void;
  error?: string;
  hint?: string;
  name?: string;
}

/** Multi-select as a wrap of toggle chips (real checkboxes, so it's keyboard and screen-reader friendly). */
export function CheckboxGroup({ label, options, value, onChange, error, hint, name }: CheckboxGroupProps) {
  const { t } = useTranslation();
  const id = useId();
  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : options.map((o) => o.value).filter((o) => o === v || value.includes(o)));

  return (
    <fieldset
      className="space-y-2"
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      aria-invalid={!!error || undefined}
    >
      <legend className="mb-1.5 block text-sm font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = value.includes(o.value);
          return (
            <label
              key={o.value}
              className={clsx(
                'inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-sm ring-1 transition-colors',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600',
                checked ? 'bg-brand-800 text-white ring-brand-800' : 'bg-white text-ink ring-brand-200 hover:bg-brand-50',
              )}
            >
              <input
                type="checkbox"
                name={name}
                className="sr-only"
                checked={checked}
                onChange={() => toggle(o.value)}
              />
              <span aria-hidden="true">{checked ? '✓' : '+'}</span>
              {o.label}
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {t(error, { defaultValue: error })}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </fieldset>
  );
}
