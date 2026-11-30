/** Central TanStack Query keys so invalidation stays consistent across features. */
export const qk = {
  myProfile: ['profile', 'me'] as const,
  dashboard: ['dashboard'] as const,
  profiles: ['profiles'] as const,
  search: (params: Record<string, unknown>) => ['profiles', 'search', params] as const,
  profile: (userId: string) => ['profiles', 'detail', userId] as const,
  requests: ['requests'] as const,
  requestList: (direction: 'sent' | 'received', params: Record<string, unknown>) =>
    ['requests', direction, params] as const,
  biodata: (ownerId: string) => ['biodata', ownerId] as const,
  notifications: ['notifications'] as const,
  notificationList: (params: Record<string, unknown>) => ['notifications', 'list', params] as const,
  unreadCount: ['notifications', 'unread'] as const,
  privacy: ['privacy'] as const,
  content: (slug: string) => ['content', slug] as const,
};
