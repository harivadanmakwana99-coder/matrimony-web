import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { EmptyState } from '@/components/ui/EmptyState';

/** Shown when the API answers BASIC_INFO_REQUIRED: discovery needs the viewer's basic step. */
export function BasicInfoPrompt() {
  const { t } = useTranslation();
  return (
    <EmptyState
      title={t('search.basicRequiredTitle')}
      body={t('search.basicRequiredBody')}
      action={
        <Link
          to="/complete-profile?step=basic"
          className="inline-flex h-11 items-center rounded-xl bg-brand-800 px-5 font-semibold text-white hover:bg-brand-900"
        >
          {t('search.basicRequiredCta')}
        </Link>
      }
    />
  );
}
