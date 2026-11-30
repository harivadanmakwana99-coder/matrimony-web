import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { api } from '@/lib/apiClient';
import type {
  AuthResponseDto,
  ChangePasswordInput,
  ConfirmPasswordInput,
  CurrentUserDto,
  PrivacySettingsDto,
  PrivacySettingsInput,
  UpdateAccountInput,
} from '@/shared';

export const accountApi = {
  update: (body: UpdateAccountInput) => api<{ user: CurrentUserDto }>('/account', { method: 'PATCH', body }),
  getPrivacy: () => api<PrivacySettingsDto>('/privacy'),
  updatePrivacy: (body: PrivacySettingsInput) => api<PrivacySettingsDto>('/privacy', { method: 'PUT', body }),
  changePassword: (body: ChangePasswordInput) => api<AuthResponseDto>('/auth/change-password', { method: 'POST', body }),
  logoutAll: () => api<void>('/auth/logout-all', { method: 'POST' }),
  deactivate: (body: ConfirmPasswordInput) => api<{ user: CurrentUserDto }>('/account/deactivate', { method: 'POST', body }),
  reactivate: () => api<{ user: CurrentUserDto }>('/account/reactivate', { method: 'POST' }),
  remove: (body: ConfirmPasswordInput) => api<void>('/account', { method: 'DELETE', body }),
};

/** Reactivate a DEACTIVATED account and refresh everything that depends on account status. */
export function useReactivate() {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: accountApi.reactivate,
    onSuccess: ({ user }) => {
      setUser(user);
      void queryClient.invalidateQueries();
    },
  });
}
