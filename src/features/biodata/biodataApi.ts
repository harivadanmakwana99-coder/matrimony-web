import { api, withQuery } from '@/lib/apiClient';
import type { BiodataViewDto, SignedUrlDto } from '@/shared';

export const biodataApi = {
  view: (ownerId: string) => api<BiodataViewDto>(`/biodata/${encodeURIComponent(ownerId)}`),
  /** 5-minute signed URL; fetch on click and never store. */
  documentUrl: (ownerId: string, disposition: 'inline' | 'attachment') =>
    api<SignedUrlDto>(withQuery(`/biodata/${encodeURIComponent(ownerId)}/document-url`, { disposition })),
};
