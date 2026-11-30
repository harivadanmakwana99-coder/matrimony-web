import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { SelectOption } from '@/components/ui/Select';

export type EnumName =
  | 'Gender'
  | 'MaritalStatus'
  | 'ProfileCreatedBy'
  | 'EducationLevel'
  | 'Profession'
  | 'IncomeRange'
  | 'Religion'
  | 'SpokenLanguage'
  | 'FamilyType'
  | 'AccessRequestStatus'
  | 'NotificationType'
  | 'ReportReason'
  | 'ProfileVisibility'
  | 'PhotoVisibility'
  | 'ContactVisibility'
  | 'ModerationStatus'
  | 'Gol';

/** Translate a stored enum code: `enums.<EnumName>.<VALUE>`. */
export function useEnumLabel() {
  const { t } = useTranslation();
  return useCallback(
    (name: EnumName, value: string | null | undefined): string => (value ? t(`enums.${name}.${value}`) : ''),
    [t],
  );
}

export function useEnumOptions(name: EnumName, values: readonly string[]): SelectOption[] {
  const label = useEnumLabel();
  return values.map((v) => ({ value: v, label: label(name, v) }));
}
