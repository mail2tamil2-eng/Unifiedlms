import { useState } from 'react';
import { Outlet, useLocation, useMatches, useNavigate } from 'react-router';
import { Eye, Home, LayoutGrid, LogOut, UserRound } from 'lucide-react';
import logo from '@/assets/brand/axle-korp-logo.jpg';
import logoMark from '@/assets/brand/axle-mark.svg';
import { AppHeader, AppSidebar, AppToaster, DropdownMenu, type MenuEntry, type NavGroup } from '@/design-system';
import { ROLES, ROLE_LABELS } from '@/platform/auth/roles.ts';
import { useSession } from '@/platform/auth/session-context.ts';
import { SIGN_IN_REQUIRED } from '@/platform/auth/sign-in-mode.ts';
import type { ModuleContract, ShellRouteHandle } from '@/platform/module-contract.ts';
import { moduleKey, readJSON, writeJSON } from '@/platform/storage.ts';
import { DemoRoleBanner } from './DemoRoleBanner';
import { activeNavId, buildNav, navId } from './nav.ts';

const COLLAPSED_KEY = moduleKey('shell', 'sidebar-collapsed');

function isWorkspace(handle: unknown): boolean {
  return typeof handle === 'object' && handle !== null && (handle as ShellRouteHandle).workspace === true;
}

function initialCollapsed(): boolean {
  const saved = readJSON<unknown>(COLLAPSED_KEY, null);
  if (typeof saved === 'boolean') return saved;
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;
}

/**
 * The frame every module renders in: white SaaS sidebar (D-11, D-14), header with the user menu,
 * the demo "view as" control, and the page outlet.
 */
export function AppShell({ modules }: { modules: readonly ModuleContract[] }) {
  const { user, role, demoRole, logout, setDemoRole } = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  // Workspace pages (D-21): the sidebar starts collapsed each time one opens and can be expanded
  // for that visit; the saved preference for normal pages is left alone. No page padding or page scroll.
  const workspace = useMatches().some((m) => isWorkspace(m.handle));
  const [workspaceExpanded, setWorkspaceExpanded] = useState(false);
  const [wasWorkspace, setWasWorkspace] = useState(workspace);
  if (workspace !== wasWorkspace) {
    setWasWorkspace(workspace);
    setWorkspaceExpanded(false);
  }
  // Called for every registered module, every render (the module list never changes), so hook order is stable.
  const badges = new Map<string, number | undefined>();
  for (const m of modules) {
    const counts = m.useNavBadges?.() ?? {};
    for (const [itemId, count] of Object.entries(counts)) badges.set(navId(m.id, itemId), count);
  }

  if (!user || !role) return null; // RequireAccess above guarantees a session
  const headerActions = modules.filter((m) => m.HeaderAction && m.roles.includes(role));

  const nav = buildNav(modules, role);
  const paths = new Map(nav.flatMap((g) => g.items.map((i) => [i.id, i.path] as const)));
  const groups: NavGroup[] = nav.map((g) => ({
    title: g.title,
    items: g.items.map((i) => ({
      id: i.id,
      label: i.label,
      icon: i.id === 'home' ? Home : (i.icon ?? LayoutGrid),
      badge: badges.get(i.id) || undefined,
      tag: i.tag,
    })),
  }));

  const toggleCollapsed = () => {
    if (workspace) {
      setWorkspaceExpanded((e) => !e);
      return;
    }
    setCollapsed((c) => {
      writeJSON(COLLAPSED_KEY, !c);
      return !c;
    });
  };

  const menu: MenuEntry[] = [
    { type: 'label', label: 'Demo: view as role' },
    ...ROLES.map<MenuEntry>((r) => ({
      type: 'checkbox',
      label: r === user.role ? `${ROLE_LABELS[r]} (your role)` : ROLE_LABELS[r],
      checked: role === r,
      onCheckedChange: () => setDemoRole(r),
    })),
    { type: 'separator' },
    { label: 'Profile', icon: <UserRound aria-hidden />, onSelect: () => navigate('/profile') },
    // No Sign out when the app opens signed in as the demo user (D-32): there is nothing to sign in to.
    ...(SIGN_IN_REQUIRED
      ? [{
          label: 'Sign out',
          icon: <LogOut aria-hidden />,
          onSelect: () => {
            logout();
            navigate('/login', { replace: true });
          },
        }]
      : []),
  ];

  return (
    // Print (e.g. "Export PDF" on My Response): only the page content, flowing across sheets.
    <div className="flex h-full bg-surface-page print:block print:h-auto print:bg-white">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-white px-3 py-2 font-semibold text-primary-strong shadow-raised focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to main content
      </a>
      <AppSidebar
        className="shrink-0 print:hidden"
        groups={groups}
        activeId={activeNavId(nav, pathname) ?? ''}
        onNavigate={(id) => {
          const path = paths.get(id);
          if (path) navigate(path);
        }}
        collapsed={workspace ? !workspaceExpanded : collapsed}
        onToggleCollapsed={toggleCollapsed}
        logo={<img src={logo} alt="Axle KORP" className="h-9 w-auto max-w-[160px] object-contain" />}
        // Collapsed: the Axle "A" mark on its own (a crop of the full logo was cut off).
        logoMark={<img src={logoMark} alt="Axle KORP" className="block size-9 object-contain" />}
        footer={
          <>
            Powered by <b className="font-semibold">NOVACTECH</b>
          </>
        }
        footerCollapsed={<b>NT</b>}
      />
      <div className="flex min-w-0 flex-1 flex-col print:block">
        <div className="contents print:hidden">
        <AppHeader
          userName={user.name}
          userRole={ROLE_LABELS[role]}
          showSearch={false}
          showNotifications={false}
          renderUserMenu={(trigger) => <DropdownMenu trigger={trigger} items={menu} modal={false} />}
          actions={headerActions.map(({ id, HeaderAction }) => HeaderAction && <HeaderAction key={id} />)}
        />
        {demoRole && <DemoRoleBanner role={demoRole} accountRole={user.role} onReset={() => setDemoRole(null)} icon={<Eye aria-hidden className="size-4" />} />}
        </div>
        {/* The page scrolls inside <main>, so it is a tab stop (WCAG 2.1.1): pages with no links or buttons,
            like the dashboards, can still be scrolled from the keyboard. Workspace pages manage their own panes. */}
        <main
          id="main"
          tabIndex={workspace ? -1 : 0}
          data-workspace={workspace || undefined}
          className={
            workspace
              ? 'min-h-0 flex-1 overflow-hidden focus:outline-none'
              : 'flex-1 overflow-y-auto px-8 py-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary print:overflow-visible print:p-0'
          }
        >
          <Outlet />
        </main>
      </div>
      <AppToaster />
    </div>
  );
}
