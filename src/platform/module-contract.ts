import type { ComponentType, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { RouteObject } from 'react-router';
import type { Role } from './auth/roles.ts';

/** A navigation entry a module contributes to the shell. */
export interface ModuleNavItem {
  id: string;
  label: string;
  /** Absolute path, inside the module's basePath. */
  path: string;
  /** Roles that see this entry. Omitted means every role the module allows. */
  roles?: readonly Role[];
  /** Sidebar icon (a lucide-react icon). */
  icon?: LucideIcon;
  /** Sidebar group title, e.g. "Content" or "Business". Entries without one go in the first group. */
  group?: string;
  /** Small text tag, e.g. "On hold". */
  tag?: string;
}

/**
 * What every module exposes to the shell (ARCHITECTURE_PROPOSAL.md option D).
 * Modules never import each other; the app assembles them through this contract.
 */
export interface ModuleContract {
  /** Stable id, kebab-case, e.g. `ecommerce`. */
  id: string;
  title: string;
  /** URL prefix owned by the module, e.g. `/admin/commerce`. Must start with `/`. */
  basePath: string;
  /** Roles allowed to open the module. */
  roles: readonly Role[];
  /** Routes relative to basePath. */
  routes: RouteObject[];
  nav: readonly ModuleNavItem[];
  /**
   * Optional state provider (e.g. a mock store), mounted once around the whole shell so the
   * module's pages, nav badges and header action share it, and so two modules can share one store.
   */
  Provider?: ComponentType<{ children: ReactNode }>;
  /** Optional hook returning live badge counts by nav item id (e.g. cart items). Called on every render. */
  useNavBadges?: () => Readonly<Record<string, number | undefined>>;
  /** Optional control placed in the header for roles that may open the module (e.g. a cart button). */
  HeaderAction?: ComponentType;
  /**
   * Roles whose Home is this module's basePath (the role dashboards, D-25): the sidebar's Home entry
   * opens it and `/` redirects there. At most one module may claim a role.
   */
  homeFor?: readonly Role[];
}

/** Route `handle` a module sets on full-screen tools (D-21): the shell then hides its sidebar and header. */
export interface ShellRouteHandle {
  workspace?: boolean;
}

/** The module that is Home for `role`, if any. */
export function homeModule(modules: readonly ModuleContract[], role: Role): ModuleContract | undefined {
  return modules.find((m) => m.homeFor?.includes(role) && m.roles.includes(role));
}

/**
 * Fails fast on duplicate ids, malformed or overlapping base paths, and nav
 * entries outside their module, so route collisions (risk R-03) surface at
 * startup instead of as silently shadowed pages.
 */
/** Paths the app itself owns, outside any module: the login page and the Profile page (Phase 10c). */
export const RESERVED_PATHS = ['/login', '/profile'] as const;

export function validateModules(modules: readonly ModuleContract[]): void {
  const ids = new Set<string>();
  for (const m of modules) {
    if (RESERVED_PATHS.some((r) => m.basePath === r || m.basePath.startsWith(`${r}/`))) {
      throw new Error(`Module "${m.id}": basePath "${m.basePath}" is reserved by the app`);
    }
    if (ids.has(m.id)) throw new Error(`Duplicate module id "${m.id}"`);
    ids.add(m.id);
    if (!m.basePath.startsWith('/') || m.basePath === '/' || m.basePath.endsWith('/')) {
      throw new Error(`Module "${m.id}": basePath "${m.basePath}" must start with "/" and not end with "/"`);
    }
    for (const item of m.nav) {
      if (item.path !== m.basePath && !item.path.startsWith(`${m.basePath}/`)) {
        throw new Error(`Module "${m.id}": nav path "${item.path}" is outside "${m.basePath}"`);
      }
    }
  }
  const homes = new Map<Role, string>();
  for (const m of modules) {
    for (const r of m.homeFor ?? []) {
      if (!m.roles.includes(r)) throw new Error(`Module "${m.id}": homeFor role "${r}" cannot open the module`);
      const other = homes.get(r);
      if (other) throw new Error(`Modules "${other}" and "${m.id}" are both Home for "${r}"`);
      homes.set(r, m.id);
    }
  }
  for (const a of modules) {
    for (const b of modules) {
      if (a !== b && (a.basePath === b.basePath || b.basePath.startsWith(`${a.basePath}/`))) {
        throw new Error(`Modules "${a.id}" and "${b.id}" overlap: "${a.basePath}" contains "${b.basePath}"`);
      }
    }
  }
}
