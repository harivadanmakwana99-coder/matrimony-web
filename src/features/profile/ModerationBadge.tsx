import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import type { ModerationStatus } from '@/shared';

const tone = { PENDING: 'warning', APPROVED: 'success', REJECTED: 'danger' } as const;

export function ModerationBadge({ status }: { status: ModerationStatus }) {
  const { t } = useTranslation();
  return <Badge tone={tone[status]}>{t(`enums.ModerationStatus.${status}`)}</Badge>;
}
