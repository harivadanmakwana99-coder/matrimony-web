import { config } from '@/config';
import { ageFromDob, LIMITS, type BasicInfoInput, type CareerInput, type MyProfileDto, type PersonalInput, type PreferencesInput } from '@/shared';

/** Form fields use '' for "no value"; the API normalizes '' to null for optional text. */
const s = (v: string | null | undefined) => v ?? '';

export function basicDefaults(p: MyProfileDto, fallbackName: string): BasicInfoInput {
  const b = p.basic;
  return {
    fullName: b?.fullName ?? fallbackName,
    displayName: s(b?.displayName),
    gender: b?.gender ?? ('' as BasicInfoInput['gender']),
    dateOfBirth: b?.dateOfBirth ?? '',
    heightCm: b?.heightCm ?? (Number.NaN as number),
    maritalStatus: b?.maritalStatus ?? ('' as BasicInfoInput['maritalStatus']),
    city: b?.city ?? 'Patan',
    state: b?.state ?? 'Gujarat',
    country: b?.country ?? 'India',
    profileCreatedBy: b?.profileCreatedBy ?? ('' as BasicInfoInput['profileCreatedBy']),
  };
}

export function careerDefaults(p: MyProfileDto): CareerInput {
  const c = p.career;
  return {
    highestEducation: c?.highestEducation ?? ('' as CareerInput['highestEducation']),
    educationDetails: s(c?.educationDetails),
    college: s(c?.college),
    profession: c?.profession ?? ('' as CareerInput['profession']),
    jobTitle: s(c?.jobTitle),
    company: s(c?.company),
    annualIncome: c?.annualIncome ?? 'NOT_DISCLOSED',
    workLocation: s(c?.workLocation),
  };
}

export function personalDefaults(p: MyProfileDto): PersonalInput {
  const x = p.personal;
  return {
    religion: x?.religion ?? 'HINDU',
    gol: x?.gol ?? ('' as PersonalInput['gol']),
    // The platform serves one samaj: prefill it for new profiles (still editable).
    community: x ? s(x.community) : config.community.gu,
    motherTongue: x?.motherTongue ?? 'GUJARATI',
    languagesKnown: x?.languagesKnown ?? [],
    familyType: x?.familyType ?? ('' as PersonalInput['familyType']),
    fatherOccupation: s(x?.fatherOccupation),
    motherOccupation: s(x?.motherOccupation),
    siblings: s(x?.siblings),
    nativePlace: s(x?.nativePlace),
    familyDetails: s(x?.familyDetails),
    aboutMe: x?.aboutMe ?? '',
  };
}

const clampAge = (n: number) => Math.min(LIMITS.maxAge, Math.max(18, n));

/** Sensible starting range around the member's own age when no preferences are saved yet. */
export function preferencesDefaults(p: MyProfileDto): PreferencesInput {
  const x = p.preferences;
  if (x) {
    return {
      ...x,
      partnerExpectations: s(x.partnerExpectations),
      lifeGoals: s(x.lifeGoals),
      marriageExpectations: s(x.marriageExpectations),
      additionalPreferences: s(x.additionalPreferences),
    };
  }
  const age = p.basic ? ageFromDob(p.basic.dateOfBirth) : 25;
  const male = p.basic?.gender === 'MALE';
  return {
    ageMin: clampAge(male ? Math.max(LIMITS.minAge.FEMALE, age - 7) : Math.max(LIMITS.minAge.MALE, age - 1)),
    ageMax: clampAge(male ? age + 1 : age + 7),
    heightMinCm: null,
    heightMaxCm: null,
    educations: [],
    professions: [],
    maritalStatuses: [],
    religions: [],
    locations: [],
    partnerExpectations: '',
    lifeGoals: '',
    marriageExpectations: '',
    additionalPreferences: '',
  };
}

/** Height choices on a 1-inch grid within the allowed range, keeping any saved off-grid value. */
export function heightOptionValues(extra?: number | null): number[] {
  const values = new Set<number>();
  for (let inch = Math.ceil(LIMITS.heightCm.min / 2.54); inch * 2.54 <= LIMITS.heightCm.max; inch++) {
    const cm = Math.round(inch * 2.54);
    if (cm >= LIMITS.heightCm.min && cm <= LIMITS.heightCm.max) values.add(cm);
  }
  if (extra && extra >= LIMITS.heightCm.min && extra <= LIMITS.heightCm.max) values.add(extra);
  return [...values].sort((a, b) => a - b);
}
