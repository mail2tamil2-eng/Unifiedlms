import type { ReactNode } from 'react';
import type { ModuleContract } from '@/platform/module-contract.ts';

/** Mounts each distinct module Provider once (two modules may share one store) around the shell. */
export function ModuleProviders({ modules, children }: { modules: readonly ModuleContract[]; children: ReactNode }) {
  const providers = [...new Set(modules.flatMap((m) => (m.Provider ? [m.Provider] : [])))];
  return providers.reduceRight<ReactNode>((inner, Provider) => <Provider>{inner}</Provider>, children);
}
