import { api } from '@/lib/apiClient';
import type {
  AuthResponseDto,
  CurrentUserDto,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '@/shared';

export const authApi = {
  register: (body: RegisterInput) => api<AuthResponseDto>('/auth/register', { method: 'POST', body, auth: false }),
  login: (body: LoginInput) => api<AuthResponseDto>('/auth/login', { method: 'POST', body, auth: false }),
  logout: () => api<void>('/auth/logout', { method: 'POST', auth: false }),
  forgotPassword: (body: ForgotPasswordInput) =>
    api<{ sent: true }>('/auth/forgot-password', { method: 'POST', body, auth: false }),
  resetPassword: (body: ResetPasswordInput) =>
    api<{ reset: true }>('/auth/reset-password', { method: 'POST', body, auth: false }),
  verifyEmail: (token: string) =>
    api<{ verified: true }>('/auth/verify-email', { method: 'POST', body: { token }, auth: false }),
  resendVerificationEmail: () => api<{ sent: true }>('/auth/resend-verification-email', { method: 'POST' }),
  verifyMobile: (firebaseIdToken: string) =>
    api<{ user: CurrentUserDto }>('/auth/verify-mobile', { method: 'POST', body: { firebaseIdToken } }),
  me: () => api<{ user: CurrentUserDto }>('/users/me'),
};
