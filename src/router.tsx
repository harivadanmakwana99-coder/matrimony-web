import { createBrowserRouter } from 'react-router';
import { AppLayout, AuthLayout, PublicLayout } from '@/components/layout/Layouts';
import { GuestOnly, RequireAuth, RequireVerified } from '@/features/auth/guards';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { VerifyEmailPage } from '@/features/auth/pages/VerifyEmailPage';
import { BiodataPage } from '@/features/biodata/BiodataPage';
import { ContentPage } from '@/features/content/ContentPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { PublicProfilePage } from '@/features/discovery/PublicProfilePage';
import { SearchPage } from '@/features/discovery/SearchPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { CompleteProfilePage } from '@/features/profile/CompleteProfilePage';
import { MyProfilePage } from '@/features/profile/MyProfilePage';
import { RequestsPage } from '@/features/requests/RequestsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { LandingPage } from '@/pages/LandingPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'pages/:slug', element: <ContentPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
          { path: 'forgot-password', element: <ForgotPasswordPage /> },
        ],
      },
      // Reachable whether or not signed in (opened from email links).
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: 'verify-email', element: <VerifyEmailPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: 'complete-profile', element: <CompleteProfilePage /> },
          // Bearer-only endpoints: usable before verification / while deactivated.
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          {
            element: <RequireVerified />,
            children: [
              { path: 'dashboard', element: <DashboardPage /> },
              { path: 'profile', element: <MyProfilePage /> },
              { path: 'search', element: <SearchPage /> },
              { path: 'profiles/:userId', element: <PublicProfilePage /> },
              { path: 'requests', element: <RequestsPage /> },
              { path: 'biodata/:ownerId', element: <BiodataPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
