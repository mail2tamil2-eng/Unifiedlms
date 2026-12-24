import { Navigate, Outlet, useLocation } from 'react-router';
import type { Role } from './roles.ts';
import { decideAccess } from './session.ts';
import { useSession } from './session-context.ts';

/**
 * Route guard (replaces the source ProtectedRoute). Signed out → /login, remembering the page;
 * signed in with a role that is not allowed → that role's home. Renders child routes otherwise.
 */
export function RequireAccess({ roles }: { roles?: readonly Role[] }) {
  const { role } = useSession();
  const location = useLocation();
  const decision = decideAccess(role, roles);
  if (decision.kind === 'login') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
  }
  if (decision.kind === 'redirect') return <Navigate to={decision.to} replace />;
  return <Outlet />;
}
