import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { LoginRole, User } from './mock-users.ts';
import type { Role } from './roles.ts';
import { authenticate, clearSession, effectiveRole, loadDemoRole, loadUser, saveDemoRole, saveUser } from './session.ts';
import { SessionContext, type Session } from './session-context.ts';

/** Simulated network delay, kept from the source login (500 ms). */
const LOGIN_DELAY_MS = 500;

/** Mock session for the whole app (replaces the per-module AuthContext and RoleContext). */
export function SessionProvider({ children }: { children: ReactNode }) {
  // Read synchronously so a saved sign-in never flashes the login page.
  const [user, setUser] = useState<User | null>(() => loadUser());
  const [demoRole, setDemoRoleState] = useState<Role | null>(() => (loadUser() ? loadDemoRole() : null));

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
    setUser(null);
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
