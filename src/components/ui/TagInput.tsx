import clsx from 'clsx';
import { useId, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { inputClass } from './TextField';

interface TagInputProps {
  label: string;
  value: readonly string[];
  onChange: (value: string[]) => void;
  max: number;
  maxLength?: number;
  error?: string;
  hint?: string;
  placeholder?: string;
}

/** Free-text list (e.g. preferred locations): type and press Enter / "Add", remove with ×. */
export function TagInput({ label, value, onChange, max, maxLength = 80, error, hint, placeholder }: TagInputProps) {
  const { t } = useTranslation();
  const id = useId();
  const [draft, setDraft] = useState('');
  const full = value.length >= max;

  const add = () => {
    const v = draft.trim();
    if (!v || full) return;
    if (!value.some((x) => x.toLowerCase() === v.toLowerCase())) onChange([...value, v]);
    setDraft('');
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    }
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={label}>
          {value.map((v) => (
            <li key={v} className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-3 pr-1 text-sm text-brand-900 ring-1 ring-brand-200">
              {v}
              <button
                type="button"
                onClick={() => onChange(value.filter((x) => x !== v))}
                aria-label={t('common.removeItem', { item: v })}
                className="rounded-full px-2 leading-none hover:bg-brand-100"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          value={draft}
          maxLength={maxLength}
          disabled={full}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={clsx(inputClass(!!error), 'disabled:bg-brand-50/50')}
        />
        <button
          type="button"
          onClick={add}
          disabled={full || !draft.trim()}
          className="h-12 shrink-0 rounded-xl px-4 font-semibold text-brand-800 ring-1 ring-brand-200 hover:bg-brand-50 disabled:opacity-50"
        >
          {t('common.add')}
        </button>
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
    </div>
  );
}
