import type { Role } from '../platform/auth/roles.ts';
import { homeModule, type ModuleContract, type ModuleNavItem } from '../platform/module-contract.ts';

export interface ShellNavItem {
  id: string;
  label: string;
  path: string;
  icon?: ModuleNavItem['icon'];
  tag?: string;
}

export interface ShellNavGroup {
  title?: string;
  items: ShellNavItem[];
}

/** Shell-wide id of a module's nav entry. */
export const navId = (moduleId: string, itemId: string) => `${moduleId}:${itemId}`;

export const HOME_NAV: ShellNavItem = { id: 'home', label: 'Home', path: '/' };

/**
 * Sidebar entries for a role: Home first (the role's dashboard when a module is Home for it), then
 * each module's entries the role may see, grouped by `group`.
 */
export function buildNav(modules: readonly ModuleContract[], role: Role): ShellNavGroup[] {
  const home = homeModule(modules, role);
  const groups = new Map<string | undefined, ShellNavItem[]>([[undefined, [home ? { ...HOME_NAV, path: home.basePath } : HOME_NAV]]]);
  for (const m of modules) {
    if (!m.roles.includes(role)) continue;
    for (const item of m.nav) {
      if (item.roles && !item.roles.includes(role)) continue;
      const list = groups.get(item.group) ?? [];
      list.push({ id: navId(m.id, item.id), label: item.label, path: item.path, icon: item.icon, tag: item.tag });
      groups.set(item.group, list);
    }
  }
  return [...groups].map(([title, items]) => ({ title, items }));
}

/** The entry to highlight: the longest path that is the current path or a parent of it. */
export function activeNavId(groups: readonly ShellNavGroup[], pathname: string): string | undefined {
  let best: ShellNavItem | undefined;
  for (const item of groups.flatMap((g) => g.items)) {
    const match = item.path === '/' ? pathname === '/' : pathname === item.path || pathname.startsWith(`${item.path}/`);
    if (match && (!best || item.path.length > best.path.length)) best = item;
  }
  return best?.id;
}
