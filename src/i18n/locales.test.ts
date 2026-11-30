import { describe, expect, it } from 'vitest';
import {
  ACCESS_REQUEST_STATUSES,
  CONTACT_VISIBILITY,
  EDUCATION_LEVELS,
  ERROR_CODES,
  FAMILY_TYPES,
  GENDERS,
  INCOME_RANGES,
  LANGUAGES_SPOKEN,
  MARITAL_STATUSES,
  MODERATION_STATUSES,
  NOTIFICATION_TYPES,
  PHOTO_VISIBILITY,
  PROFESSIONS,
  PROFILE_CREATED_BY,
  PROFILE_VISIBILITY,
  RELIGIONS,
  REPORT_REASONS,
} from '@/shared';
import en from './locales/en.json';
import gu from './locales/gu.json';

type Tree = { [k: string]: string | Tree };
const flatten = (o: Tree, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [p + k] : flatten(v, `${p}${k}.`)));

const ENUMS: Record<string, readonly string[]> = {
  Gender: GENDERS,
  MaritalStatus: MARITAL_STATUSES,
  ProfileCreatedBy: PROFILE_CREATED_BY,
  EducationLevel: EDUCATION_LEVELS,
  Profession: PROFESSIONS,
  IncomeRange: INCOME_RANGES,
  Religion: RELIGIONS,
  SpokenLanguage: LANGUAGES_SPOKEN,
  FamilyType: FAMILY_TYPES,
  AccessRequestStatus: ACCESS_REQUEST_STATUSES,
  NotificationType: NOTIFICATION_TYPES,
  ReportReason: REPORT_REASONS,
  ProfileVisibility: PROFILE_VISIBILITY,
  PhotoVisibility: PHOTO_VISIBILITY,
  ContactVisibility: CONTACT_VISIBILITY,
  ModerationStatus: MODERATION_STATUSES,
};

// Every validation.* key referenced by the shared zod schemas.
const shared = import.meta.glob('../shared/schemas/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const validationKeys = new Set(
  Object.values(shared).flatMap((src) => [...src.matchAll(/'(validation\.[A-Za-z]+)'/g)].map((m) => m[1]!)),
);
validationKeys.add('validation.minAgeMale').add('validation.minAgeFemale'); // built dynamically

describe('locales', () => {
  const enKeys = new Set(flatten(en as Tree));
  const guKeys = new Set(flatten(gu as Tree));

  it('gu and en have exactly the same keys', () => {
    expect([...enKeys].filter((k) => !guKeys.has(k))).toEqual([]);
    expect([...guKeys].filter((k) => !enKeys.has(k))).toEqual([]);
  });

  it('translates every enum value', () => {
    const missing = Object.entries(ENUMS).flatMap(([name, values]) =>
      values.map((v) => `enums.${name}.${v}`).filter((k) => !enKeys.has(k)),
    );
    expect(missing).toEqual([]);
  });

  it('translates every API error code', () => {
    expect(Object.values(ERROR_CODES).filter((c) => !enKeys.has(`errors.${c}`))).toEqual([]);
  });

  it('translates every validation key used by the shared schemas', () => {
    expect([...validationKeys].filter((k) => !enKeys.has(k))).toEqual([]);
  });
});
