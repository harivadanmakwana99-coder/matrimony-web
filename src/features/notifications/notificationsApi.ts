import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { api, apiPage, withQuery } from '@/lib/apiClient';
import { qk } from '@/lib/queryKeys';
import type { NotificationDto } from '@/shared';

export const notificationsApi = {
  list: (params: { page: number; pageSize: number; unreadOnly?: boolean }) =>
    apiPage<NotificationDto>(
      withQuery('/notifications', { page: params.page, pageSize: params.pageSize, unreadOnly: params.unreadOnly ? 'true' : undefined }),
    ),
  unreadCount: () => api<{ count: number }>('/notifications/unread-count'),
  markRead: (id: string) => api<void>(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
  markAllRead: () => api<void>('/notifications/read-all', { method: 'POST' }),
};

export function useUnreadCount() {
  const { status } = useAuth();
  return useQuery({
    queryKey: qk.unreadCount,
    queryFn: notificationsApi.unreadCount,
    enabled: status === 'authenticated',
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    staleTime: 15_000,
    select: (d) => d.count,
  });
}
