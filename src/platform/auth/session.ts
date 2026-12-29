import { MOCK_ACCOUNTS, type LoginRole, type User } from './mock-users.ts';
import { isRole, type Role } from './roles.ts';
import { moduleKey, readJSON, removeKey, writeJSON, type KeyValueStore } from '../storage.ts';

/** Kept from the source modules so an existing saved sign-in still works. */
export const SESSION_KEY = 'lms_user';
/** New: the demo "view as" role (ai-credit-management's RoleContext switcher, now app-wide). */
export const DEMO_ROLE_KEY = moduleKey('platform', 'demo-role');

/**
 * Same rule as the source `login()`: the chosen role must match the account's role,
 * and email and password must match exactly.
 */
export function authenticate(email: string, password: string, role: LoginRole): User | null {
  const account = MOCK_ACCOUNTS.find((a) => a.user.role === role && a.email === email && a.password === password);
  return account ? { ...account.user } : null;
}

function isUser(value: unknown): value is User {
  if (!value || typeof value !== 'object') return false;
  const u = value as Record<string, unknown>;
  return typeof u.id === 'string' && typeof u.email === 'string' && typeof u.name === 'string' && isRole(u.role);
}

/** Restores the saved user; anything malformed is cleared (as the source did for invalid JSON). */
export function loadUser(store?: KeyValueStore): User | null {
  const value = readJSON<unknown>(SESSION_KEY, null, store);
  if (value === null) return null;
  if (isUser(value)) return value;
  removeKey(SESSION_KEY, store);
  return null;
}

export function saveUser(user: User, store?: KeyValueStore): void {
  writeJSON(SESSION_KEY, user, store);
}

export function clearSession(store?: KeyValueStore): void {
  removeKey(SESSION_KEY, store);
  removeKey(DEMO_ROLE_KEY, store);
}

export function loadDemoRole(store?: KeyValueStore): Role | null {
  const value = readJSON<unknown>(DEMO_ROLE_KEY, null, store);
  return isRole(value) ? value : null;
}

export function saveDemoRole(role: Role | null, store?: KeyValueStore): void {
  if (role) writeJSON(DEMO_ROLE_KEY, role, store);
  else removeKey(DEMO_ROLE_KEY, store);
}

/** The role the UI acts as: the demo role when one is chosen, otherwise the account's role. */
export function effectiveRole(user: User, demoRole: Role | null): Role {
  return demoRole ?? user.role;
}

export type AccessDecision = { kind: 'allow' } | { kind: 'login' } | { kind: 'redirect'; to: string };

/** Where the shell sends a user whose role cannot open a page. Every role's home is `/` (ARCHITECTURE_PROPOSAL §3.3). */
export const ROLE_HOME = '/';

/**
 * Route guard rule, from the source ProtectedRoute: no user → login; wrong role → that role's home.
 * `allowed` undefined means any signed-in user.
 */
export function decideAccess(role: Role | null, allowed?: readonly Role[]): AccessDecision {
  if (!role) return { kind: 'login' };
  if (allowed && !allowed.includes(role)) return { kind: 'redirect', to: ROLE_HOME };
  return { kind: 'allow' };
}

/** Only same-app paths may be used as the post-login destination (no open redirects). */
export function safeReturnPath(from: unknown): string {
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//') || from.startsWith('/login')) return ROLE_HOME;
  return from;
}
