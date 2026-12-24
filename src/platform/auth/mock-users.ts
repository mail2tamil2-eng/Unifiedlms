import type { Role } from './roles.ts';

/** Signed-in user. Same shape and field names as the source modules' `User`, so `lms_user` stays compatible. */
export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  tenantId?: string;
  tenantName?: string;
}

/** Roles that have a sign-in account (the source login page offers exactly these two). */
export type LoginRole = 'course_creator' | 'site_admin';

/**
 * Mock accounts, copied unchanged from the shared source AuthContext (code.zip, admin.zip, SURVEY.zip,
 * Content-creation, ai-credit-management). Prototype only: no backend exists and none is invented.
 */
export const MOCK_ACCOUNTS: ReadonlyArray<{ email: string; password: string; user: User }> = [
  {
    email: 'admin@lms.com',
    password: 'admin123',
    user: { id: 'admin-1', email: 'admin@lms.com', name: 'Site Administrator', role: 'site_admin' },
  },
  {
    email: 'creator@acme.com',
    password: 'creator123',
    user: {
      id: 'creator-1',
      email: 'creator@acme.com',
      name: 'John Doe',
      role: 'course_creator',
      tenantId: 'tenant-1',
      tenantName: 'Acme Corporation',
    },
  },
  {
    email: 'creator@techco.com',
    password: 'creator123',
    user: {
      id: 'creator-2',
      email: 'creator@techco.com',
      name: 'Jane Smith',
      role: 'course_creator',
      tenantId: 'tenant-2',
      tenantName: 'TechCo Industries',
    },
  },
];

/**
 * The user the app opens as when sign-in is off (the default since D-32). Not a sign-in account: it has no
 * password. Same organisation as the Course Creator demo account.
 */
export const DEMO_ORG_ADMIN: User = {
  id: 'org-admin-1',
  email: 'orgadmin@acme.com',
  name: 'Org Administrator',
  role: 'tenant_admin',
  tenantId: 'tenant-1',
  tenantName: 'Acme Corporation',
};

/** The credentials the source login page shows as "Demo Credentials". */
export const DEMO_CREDENTIALS = [
  { label: 'Course Creator', email: 'creator@acme.com', password: 'creator123' },
  { label: 'Site Admin', email: 'admin@lms.com', password: 'admin123' },
] as const;
