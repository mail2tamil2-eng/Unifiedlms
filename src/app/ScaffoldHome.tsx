import type { ModuleContract } from '@/platform/module-contract';

/**
 * Temporary landing page for the Phase 1 scaffold. Replaced by the role
 * dashboards and the AppShell in later phases.
 */
export function ScaffoldHome({ modules }: { modules: readonly ModuleContract[] }) {
  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col gap-6 px-6 py-16">
      <header className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold tracking-[0.07em] text-gray-600 uppercase">Phase 1 scaffold</p>
        <h1 className="text-xl font-bold">Axle KORP LMS</h1>
        <p className="text-gray-700">
          Unified application shell. Modules are migrated one phase at a time; see docs/MIGRATION_PLAN.md.
        </p>
      </header>
      <section aria-labelledby="modules-heading" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 id="modules-heading" className="text-sm font-bold">
          Registered modules ({modules.length})
        </h2>
        {modules.length === 0 ? (
          <p className="mt-2 text-gray-700">No modules migrated yet.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1">
            {modules.map((m) => (
              <li key={m.id}>
                {m.title} <span className="text-gray-600">({m.basePath})</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
