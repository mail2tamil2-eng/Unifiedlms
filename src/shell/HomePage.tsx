import { Link, Navigate } from 'react-router';
import { LayoutGrid } from 'lucide-react';
import { EmptyState, PageHeader, SectionCard } from '@/design-system';
import { ROLE_LABELS } from '@/platform/auth/roles.ts';
import { useSession } from '@/platform/auth/session-context.ts';
import { homeModule, type ModuleContract } from '@/platform/module-contract.ts';

/**
 * Role home (`/`). Every current role has a Home module (the dashboards, D-25; Content Authoring for the
 * Course Creator and AI Credits for the Credit Manager, D-31) and is sent there; a role without one gets
 * this list of the modules it can open.
 */
export function HomePage({ modules }: { modules: readonly ModuleContract[] }) {
  const { user, role, tenant } = useSession();
  if (!user || !role) return null;
  const home = homeModule(modules, role);
  if (home) return <Navigate to={home.basePath} replace />;
  const available = modules.filter((m) => m.roles.includes(role));
  return (
    <>
      <PageHeader title={`Welcome, ${user.name}`} />
      <p className="mb-6 mt-1 text-[13px] text-fg-secondary">
        {ROLE_LABELS[role]}
        {tenant && <> · {tenant.name}</>}
      </p>
      <SectionCard title="Your modules">
        {available.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No modules yet"
            description={`Modules for ${ROLE_LABELS[role]} appear here as they are migrated into Axle KORP.`}
          />
        ) : (
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {available.map((m) => (
              <li key={m.id}>
                <Link
                  to={m.nav[0]?.path ?? m.basePath}
                  className="block rounded-xl border border-border p-4 font-semibold text-fg hover:border-primary-border hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {m.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}
