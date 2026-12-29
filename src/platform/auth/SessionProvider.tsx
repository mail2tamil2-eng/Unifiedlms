import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { DEMO_ORG_ADMIN, type LoginRole, type User } from './mock-users.ts';
import type { Role } from './roles.ts';
import { authenticate, clearSession, effectiveRole, loadDemoRole, loadUser, saveDemoRole, saveUser } from './session.ts';
import { SessionContext, type Session } from './session-context.ts';
import { SIGN_IN_REQUIRED } from './sign-in-mode.ts';

/** Simulated network delay, kept from the source login (500 ms). */
const LOGIN_DELAY_MS = 500;

/** Who is signed in when nobody has signed in: nobody when sign-in is on, else the demo Org Admin (D-32). */
const SIGNED_OUT_USER: User | null = SIGN_IN_REQUIRED ? null : DEMO_ORG_ADMIN;

/** Mock session for the whole app (replaces the per-module AuthContext and RoleContext). */
export function SessionProvider({ children }: { children: ReactNode }) {
  // Read synchronously so a saved sign-in never flashes the login page. A saved sign-in still wins over the demo user.
  const [user, setUser] = useState<User | null>(() => loadUser() ?? SIGNED_OUT_USER);
  const [demoRole, setDemoRoleState] = useState<Role | null>(() => ((loadUser() ?? SIGNED_OUT_USER) ? loadDemoRole() : null));

  const login = useCallback(async (email: string, password: string, role: LoginRole) => {
    await new Promise((resolve) => setTimeout(resolve, LOGIN_DELAY_MS));
    const found = authenticate(email, password, role);
    if (!found) return false;
    saveUser(found);
    saveDemoRole(null);
    setDemoRoleState(null);
    setUser(found);
    return true;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setDemoRoleState(null);
    setUser(SIGNED_OUT_USER);
  }, []);

  const setDemoRole = useCallback(
    (role: Role | null) => {
      const next = role === user?.role ? null : role;
      saveDemoRole(next);
      setDemoRoleState(next);
    },
    [user],
  );

  const value = useMemo<Session>(
    () => ({
      user,
      role: user ? effectiveRole(user, demoRole) : null,
      demoRole: user ? demoRole : null,
      tenant: user?.tenantId ? { id: user.tenantId, name: user.tenantName ?? user.tenantId } : null,
      login,
      logout,
      setDemoRole,
    }),
    [user, demoRole, login, logout, setDemoRole],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
