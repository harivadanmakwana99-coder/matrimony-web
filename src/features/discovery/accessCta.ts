import type { ErrorCode, ViewerAccessDto } from '@/shared';

export type AccessCta =
  | { kind: 'approved' }
  | { kind: 'pending'; requestId: string | null }
  | { kind: 'noBiodata' }
  | { kind: 'request' }
  | { kind: 'blocked'; reason: ErrorCode | null; retryAfter: string | null };

/**
 * What the biodata-access call-to-action on a profile should show.
 * Order matters: an existing grant or pending request wins over everything else.
 */
export function accessCtaState(access: ViewerAccessDto, hasBiodata: boolean): AccessCta {
  if (access.status === 'APPROVED') return { kind: 'approved' };
  if (access.status === 'PENDING') return { kind: 'pending', requestId: access.requestId };
  if (!hasBiodata) return { kind: 'noBiodata' };
  if (access.canRequest) return { kind: 'request' };
  return { kind: 'blocked', reason: access.blockedReason, retryAfter: access.retryAfter };
}
