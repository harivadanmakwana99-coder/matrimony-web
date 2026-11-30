import { Navigate, Outlet, useLocation } from 'react-router';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { isFullyVerified, useAuth } from './AuthProvider';

/**
 * UX-only guard. Real protection is on the API: every protected endpoint
 * verifies the access token and the account state server-side.
 */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageSpinner />;
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

/** Signed-in, but must finish email + mobile verification first. */
export function RequireVerified() {
  const { user } = useAuth();
  if (!isFullyVerified(user)) return <Navigate to="/complete-profile" replace />;
  return <Outlet />;
}

/** Only allow same-app relative paths (prevents open redirects like `//evil.com`). */
const safeFrom = (from: unknown): string | null =>
  typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : null;

/**
 * Login/register pages: once a session exists (after login/register or on reload),
 * send the user on — to verification first, otherwise back to where they came from.
 */
export function GuestOnly() {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageSpinner />;
  if (status === 'authenticated') {
    const from = safeFrom((location.state as { from?: unknown } | null)?.from);
    return <Navigate to={isFullyVerified(user) ? (from ?? '/dashboard') : '/complete-profile'} replace />;
  }
  return <Outlet />;
}
