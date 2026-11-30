import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiPage, withQuery } from '@/lib/apiClient';
import { qk } from '@/lib/queryKeys';
import type { AccessRequestDto, AccessRequestStatus, CreateAccessRequestInput } from '@/shared';

export type RequestDirection = 'received' | 'sent';
export type RequestAction = 'cancel' | 'approve' | 'reject' | 'revoke';

export const requestsApi = {
  list: (direction: RequestDirection, params: { page: number; pageSize: number; status?: AccessRequestStatus }) =>
    apiPage<AccessRequestDto>(withQuery(`/access-requests/${direction}`, params)),
  create: (body: CreateAccessRequestInput) => api<AccessRequestDto>('/access-requests', { method: 'POST', body }),
  act: (id: string, action: RequestAction) =>
    api<AccessRequestDto>(`/access-requests/${encodeURIComponent(id)}/${action}`, { method: 'POST' }),
};

/** Everything a request state change can affect. */
export function useInvalidateRequests() {
  const queryClient = useQueryClient();
  return (counterpartId?: string | null) => {
    void queryClient.invalidateQueries({ queryKey: qk.requests });
    void queryClient.invalidateQueries({ queryKey: qk.dashboard });
    void queryClient.invalidateQueries({ queryKey: qk.notifications });
    if (counterpartId) {
      void queryClient.invalidateQueries({ queryKey: qk.profile(counterpartId) });
      void queryClient.invalidateQueries({ queryKey: qk.biodata(counterpartId) });
    }
  };
}

export function useRequestAction() {
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: RequestAction; counterpartId?: string | null }) =>
      requestsApi.act(id, action),
    onSuccess: (_res, vars) => invalidate(vars.counterpartId),
  });
}
