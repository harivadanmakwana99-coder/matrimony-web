import { api, apiPage, withQuery } from '@/lib/apiClient';
import type { CreateReportInput, ProfileCardDto, PublicProfileDto, SearchProfilesInput } from '@/shared';

export const discoveryApi = {
  search: (params: SearchProfilesInput) =>
    apiPage<ProfileCardDto>(withQuery('/profiles', params as Record<string, string | number | undefined>)),
  suggested: (limit = 8) => api<ProfileCardDto[]>(withQuery('/profiles/suggested', { limit })),
  recent: (limit = 8) => api<ProfileCardDto[]>(withQuery('/profiles/recent', { limit })),
  profile: (userId: string) => api<PublicProfileDto>(`/profiles/${encodeURIComponent(userId)}`),
  report: (body: CreateReportInput) => api<{ id: string }>('/reports', { method: 'POST', body }),
};
