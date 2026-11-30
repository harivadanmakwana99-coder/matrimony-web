import clsx from 'clsx';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FieldShell, inputClass } from './TextField';

/** Common codes for samaj families in India and abroad. */
const COUNTRY_CODES = ['+91', '+1', '+44', '+971', '+61', '+64', '+65', '+254', '+256'] as const;

function split(e164: string): { code: string; number: string } {
  const code = [...COUNTRY_CODES].sort((a, b) => b.length - a.length).find((c) => e164.startsWith(c));
  return code ? { code, number: e164.slice(code.length) } : { code: '+91', number: e164.replace(/^\+/, '') };
}

interface MobileFieldProps {
  label: string;
  value: string;
  onChange: (e164: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  name?: string;
}

/** Country code + national number, emitting a single E.164 value. */
export function MobileField({ label, value, onChange, onBlur, error, hint, name }: MobileFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const initial = split(value);
  const [code, setCode] = useState(initial.code);
  const number = value ? split(value).number : '';

  const emit = (c: string, n: string) => onChange(n ? `${c}${n}` : '');

  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      {/* Width lives on wrapper divs: inputClass() sets w-full, which would override a width class on the control. */}
      <div className="flex gap-2">
        <div className="w-24 shrink-0">
        <select
          aria-label={t('auth.countryCode')}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            emit(e.target.value, number);
          }}
          className={clsx(inputClass(false), 'px-3')}
        >
          {COUNTRY_CODES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        </div>
        <div className="min-w-0 flex-1">
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={12}
          value={number}
          onBlur={onBlur}
          onChange={(e) => emit(code, e.target.value.replace(/\D/g, ''))}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={inputClass(!!error)}
          placeholder="98765 43210"
        />
        </div>
      </div>
    </FieldShell>
  );
}
