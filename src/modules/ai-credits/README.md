# AI Credits module

Migrated from the `ai-credit-management` repository (commit `7ed0c41`, only its `/ai-credits` subtree) in
Phase 6. Site Admins manage credit plans and assign plans and credits to tenants. Credit Managers manage tenant
credits. Org Admins see their own organisation's credits and can stop future allocations when permitted.

| Page | Path | Roles |
|---|---|---|
| Credit Management (assign tenant, top-up, edit/change plan, activate or deactivate allocation) | `/ai-credits` | Site Admin, Credit Manager (it is their Home since Phase 12, D-31) |
| Credit Usage, sidebar label since Phase 12 (page title "AI Credit Management"; own organisation: balance, usage, history, inactivate plan) | `/ai-credits` | Org Admin |
| Plan Management | `/ai-credits/plans` | Site Admin |
| Credit Monitoring (not in the sidebar, as in the source) | `/ai-credits/monitoring` | Site Admin |

Credit Managers and Org Admins who open another AI Credits URL are sent to `/ai-credits`, as in the source. Data
is the source mock data in component state, so changes reset on reload. There is no backend.

## What changed from the source
- Roles: the source's header role switcher (`RoleContext`) is replaced by the session role, so the shell's demo
  "view as role" control switches roles (`role.tsx` maps them). Pages still call `useRole()`.
- Shell: the source sidebar, header and Toaster are replaced by the Axle KORP shell.
- Components: the Radix `ui/switch` and `ui/tabs` are the design-system `Toggle` and `Tabs`.
- Styles: colours are design tokens. The form CSS no longer lightens input borders or hides the source layout on
  mobile. Some text colours are darker so they pass WCAG AA (axe). Org Admin's organisation name is the page `h1`.
- `OrgCreditDashboardPage` is not routed in the source either. It is kept, with a Storybook story.
- Unused code removed under strict TypeScript: `TenantCard` (Monitoring) and `toggleStatus` (Credit Management).

See DECISIONS.md D-19.
