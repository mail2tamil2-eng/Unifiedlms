import { createContext, useContext } from 'react';
import type { LoginRole, User } from './mock-users.ts';
import type { Role } from './roles.ts';

export interface Tenant {
  id: string;
  name: string;
}

export interface Session {
  user: User | null;
  /** Role the UI acts as: the demo role when chosen, else the account's role. Null when signed out. */
  role: Role | null;
  /** Set when the demo "view as" control overrides the account role. */
  demoRole: Role | null;
  /** The user's organisation (course creators belong to one; site admins do not). */
  tenant: Tenant | null;
  login: (email: string, password: string, role: LoginRole) => Promise<boolean>;
  logout: () => void;
  /** Demo only, not a security boundary. Null returns to the account's own role. */
  setDemoRole: (role: Role | null) => void;
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession must be used within a SessionProvider');
  return session;
}
