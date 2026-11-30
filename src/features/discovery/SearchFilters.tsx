import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import { useEnumOptions } from '@/lib/enums';
import { formatHeight } from '@/lib/format';
import { GOLS, EDUCATION_LEVELS, LANGUAGES_SPOKEN, LIMITS, MARITAL_STATUSES, PROFESSIONS, RELIGIONS } from '@/shared';
import { heightOptionValues } from '@/features/profile/wizard/formDefaults';
import { FILTER_KEYS, parseSearchParams, type FilterKey, type SearchState } from './searchParams';

type Draft = Record<FilterKey, string>;

const toDraft = (s: Partial<SearchState>): Draft =>
  Object.fromEntries(FILTER_KEYS.map((k) => [k, s[k] === undefined ? '' : String(s[k])])) as Draft;

interface SearchFiltersProps {
  value: SearchState;
  onApply: (filters: Partial<SearchState>) => void;
  idPrefix: string;
}

export function SearchFilters({ value, onApply, idPrefix }: SearchFiltersProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<Draft>(() => toDraft(value));
  const set = (k: FilterKey) => (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [k]: e.target.value }));

  const ages = Array.from({ length: LIMITS.maxAge - 18 + 1 }, (_, i) => String(18 + i)).map((a) => ({ value: a, label: a }));
  const heights = heightOptionValues().map((cm) => ({ value: String(cm), label: formatHeight(cm) }));
  const any = t('common.any');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(draft).filter(([, v]) => v.trim() !== ''));
    const parsed = parseSearchParams(params);
    const filters: Partial<SearchState> = {};
    for (const k of FILTER_KEYS) if (parsed[k] !== undefined) (filters as Record<string, unknown>)[k] = parsed[k];
    onApply(filters);
  };
  const reset = () => {
    setDraft(toDraft({}));
    onApply({});
  };

  const id = (k: string) => `${idPrefix}-${k}`;

  return (
    <form onSubmit={submit} className="space-y-4" aria-label={t('search.filters')}>
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-1.5 text-sm font-bold text-brand-800">{t('search.age')}</legend>
        <Select id={id('ageMin')} label={t('search.from')} placeholder={any} options={ages} value={draft.ageMin} onChange={set('ageMin')} />
        <Select id={id('ageMax')} label={t('search.to')} placeholder={any} options={ages} value={draft.ageMax} onChange={set('ageMax')} />
      </fieldset>
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-1.5 text-sm font-bold text-brand-800">{t('search.height')}</legend>
        <Select id={id('heightMin')} label={t('search.from')} placeholder={any} options={heights} value={draft.heightMin} onChange={set('heightMin')} />
        <Select id={id('heightMax')} label={t('search.to')} placeholder={any} options={heights} value={draft.heightMax} onChange={set('heightMax')} />
      </fieldset>
      <TextField id={id('city')} label={t('profile.fields.city')} value={draft.city} onChange={set('city')} maxLength={80} />
      <TextField id={id('state')} label={t('profile.fields.state')} value={draft.state} onChange={set('state')} maxLength={80} />
      <Select id={id('education')} label={t('profile.fields.highestEducation')} placeholder={any} options={useEnumOptions('EducationLevel', EDUCATION_LEVELS)} value={draft.education} onChange={set('education')} />
      <Select id={id('profession')} label={t('profile.fields.profession')} placeholder={any} options={useEnumOptions('Profession', PROFESSIONS)} value={draft.profession} onChange={set('profession')} />
      <Select id={id('maritalStatus')} label={t('profile.fields.maritalStatus')} placeholder={any} options={useEnumOptions('MaritalStatus', MARITAL_STATUSES)} value={draft.maritalStatus} onChange={set('maritalStatus')} />
      <Select id={id('motherTongue')} label={t('profile.fields.motherTongue')} placeholder={any} options={useEnumOptions('SpokenLanguage', LANGUAGES_SPOKEN)} value={draft.motherTongue} onChange={set('motherTongue')} />
      <Select id={id('gol')} label={t('profile.fields.gol')} placeholder={any} options={useEnumOptions('Gol', GOLS)} value={draft.gol} onChange={set('gol')} />
      <Select id={id('religion')} label={t('profile.fields.religion')} placeholder={any} options={useEnumOptions('Religion', RELIGIONS)} value={draft.religion} onChange={set('religion')} />
      <TextField id={id('community')} label={t('profile.fields.community')} value={draft.community} onChange={set('community')} maxLength={80} />
      <div className="flex flex-col gap-2 pt-2">
        <Button type="submit" fullWidth>
          {t('search.apply')}
        </Button>
        <Button variant="secondary" onClick={reset} fullWidth>
          {t('search.reset')}
        </Button>
      </div>
    </form>
  );
}
