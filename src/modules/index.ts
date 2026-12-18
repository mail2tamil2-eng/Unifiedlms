import type { ModuleContract } from '@/platform/module-contract';

/**
 * Registered modules, in navigation order. Each migration phase adds one entry
 * (MIGRATION_PLAN.md §2). Empty until Phase 4.
 */
export const modules: readonly ModuleContract[] = [];
