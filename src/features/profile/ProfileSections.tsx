import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Card } from '@/components/ui/Card';
import { DetailList } from '@/components/ui/DetailList';
import { useEnumLabel } from '@/lib/enums';
import { formatDate, formatHeight } from '@/lib/format';
import type { BasicInfoDto, CareerDto, PersonalDto, PreferencesDto, ProfileStep } from '@/shared';

export function SectionCard({
  title,
  editStep,
  children,
}: {
  title: string;
  editStep?: ProfileStep;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-brand-900">{title}</h2>
        {editStep && (
          <Link
            to={`/complete-profile?step=${editStep}`}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-brand-800 ring-1 ring-brand-200 hover:bg-brand-50"
            aria-label={t('myProfile.editSection', { section: title })}
          >
            {t('common.edit')}
          </Link>
        )}
      </div>
      {children}
    </Card>
  );
}

function Missing({ editStep }: { editStep?: ProfileStep }) {
  const { t } = useTranslation();
  return (
    <p className="text-muted">
      {t('myProfile.notFilled')}{' '}
      {editStep && (
        <Link to={`/complete-profile?step=${editStep}`} className="font-semibold text-brand-800 underline">
          {t('myProfile.fillNow')}
        </Link>
      )}
    </p>
  );
}

interface ProfileSectionsProps {
  basic: BasicInfoDto | null;
  career: CareerDto | null;
  personal: PersonalDto | null;
  preferences: PreferencesDto | null;
  /** Show "Edit" links into the wizard (own profile only). */
  editable?: boolean;
  /** Hide date of birth (shown as age only) for other members' biodata. */
  showDob?: boolean;
}

export function ProfileSections({ basic, career, personal, preferences, editable, showDob = true }: ProfileSectionsProps) {
  const { t, i18n } = useTranslation();
  const label = useEnumLabel();
  const lang = i18n.resolvedLanguage ?? 'gu';
  const list = (name: Parameters<typeof label>[0], values: readonly string[]) => values.map((v) => label(name, v)).join(', ');
  const step = (s: ProfileStep) => (editable ? s : undefined);

  return (
    <div className="space-y-6">
      <SectionCard title={t('profile.steps.basic')} editStep={step('basic')}>
        {basic ? (
          <DetailList
            items={[
              { label: t('profile.fields.fullName'), value: basic.fullName },
              { label: t('profile.fields.displayName'), value: basic.displayName },
              { label: t('profile.fields.gender'), value: label('Gender', basic.gender) },
              { label: t('profile.fields.age'), value: t('profile.ageYears', { age: basic.age }) },
              { label: t('profile.fields.dateOfBirth'), value: showDob ? formatDate(`${basic.dateOfBirth}T00:00:00Z`, lang) : null },
              { label: t('profile.fields.height'), value: formatHeight(basic.heightCm) },
              { label: t('profile.fields.maritalStatus'), value: label('MaritalStatus', basic.maritalStatus) },
              { label: t('profile.fields.location'), value: [basic.city, basic.state, basic.country].filter(Boolean).join(', ') },
              { label: t('profile.fields.profileCreatedBy'), value: label('ProfileCreatedBy', basic.profileCreatedBy) },
            ]}
          />
        ) : (
          <Missing editStep={step('basic')} />
        )}
      </SectionCard>

      <SectionCard title={t('profile.steps.career')} editStep={step('career')}>
        {career ? (
          <DetailList
            items={[
              { label: t('profile.fields.highestEducation'), value: label('EducationLevel', career.highestEducation) },
              { label: t('profile.fields.educationDetails'), value: career.educationDetails },
              { label: t('profile.fields.college'), value: career.college },
              { label: t('profile.fields.profession'), value: label('Profession', career.profession) },
              { label: t('profile.fields.jobTitle'), value: career.jobTitle },
              { label: t('profile.fields.company'), value: career.company },
              { label: t('profile.fields.annualIncome'), value: label('IncomeRange', career.annualIncome) },
              { label: t('profile.fields.workLocation'), value: career.workLocation },
            ]}
          />
        ) : (
          <Missing editStep={step('career')} />
        )}
      </SectionCard>

      <SectionCard title={t('profile.steps.personal')} editStep={step('personal')}>
        {personal ? (
          <DetailList
            items={[
              { label: t('profile.fields.religion'), value: label('Religion', personal.religion) },
              { label: t('profile.fields.gol'), value: label('Gol', personal.gol) },
              { label: t('profile.fields.community'), value: personal.community },
              { label: t('profile.fields.motherTongue'), value: label('SpokenLanguage', personal.motherTongue) },
              { label: t('profile.fields.languagesKnown'), value: list('SpokenLanguage', personal.languagesKnown) },
              { label: t('profile.fields.nativePlace'), value: personal.nativePlace },
              { label: t('profile.fields.familyType'), value: label('FamilyType', personal.familyType) },
              { label: t('profile.fields.fatherOccupation'), value: personal.fatherOccupation },
              { label: t('profile.fields.motherOccupation'), value: personal.motherOccupation },
              { label: t('profile.fields.siblings'), value: personal.siblings },
              { label: t('profile.fields.familyDetails'), value: personal.familyDetails, wide: true },
              { label: t('profile.fields.aboutMe'), value: personal.aboutMe, wide: true },
            ]}
          />
        ) : (
          <Missing editStep={step('personal')} />
        )}
      </SectionCard>

      <SectionCard title={t('profile.steps.preferences')} editStep={step('preferences')}>
        {preferences ? (
          <DetailList
            items={[
              { label: t('profile.fields.ageRange'), value: t('profile.ageRangeValue', { min: preferences.ageMin, max: preferences.ageMax }) },
              {
                label: t('profile.fields.heightRange'),
                value:
                  preferences.heightMinCm || preferences.heightMaxCm
                    ? `${preferences.heightMinCm ? formatHeight(preferences.heightMinCm) : t('common.any')} – ${
                        preferences.heightMaxCm ? formatHeight(preferences.heightMaxCm) : t('common.any')
                      }`
                    : null,
              },
              { label: t('profile.fields.prefEducations'), value: list('EducationLevel', preferences.educations) },
              { label: t('profile.fields.prefProfessions'), value: list('Profession', preferences.professions) },
              { label: t('profile.fields.prefMaritalStatuses'), value: list('MaritalStatus', preferences.maritalStatuses) },
              { label: t('profile.fields.prefReligions'), value: list('Religion', preferences.religions) },
              { label: t('profile.fields.prefLocations'), value: preferences.locations.join(', ') },
              { label: t('profile.fields.partnerExpectations'), value: preferences.partnerExpectations, wide: true },
              { label: t('profile.fields.lifeGoals'), value: preferences.lifeGoals, wide: true },
              { label: t('profile.fields.marriageExpectations'), value: preferences.marriageExpectations, wide: true },
              { label: t('profile.fields.additionalPreferences'), value: preferences.additionalPreferences, wide: true },
            ]}
          />
        ) : (
          <Missing editStep={step('preferences')} />
        )}
      </SectionCard>
    </div>
  );
}
