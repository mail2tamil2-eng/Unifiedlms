# E-Commerce module

Migrated from the `E-commerce` repository (commit `88907c3`) in Phase 4. Course pricing, coupons, cart,
checkout with GST, orders and tax invoices. FRD coverage and open PM questions: [`FRD_COVERAGE.md`](FRD_COVERAGE.md)
(copied unchanged; its paths and colour notes describe the source app).

| Area | Base path | Role | Module id |
|---|---|---|---|
| Admin: Course Pricing, Coupons, Orders, GST & Invoices, Commerce Settings (sidebar label since Phase 12), on-hold pages | `/admin/commerce` | Tenant Admin ("Org Admin") | `ecommerce-admin` |
| Learner: Browse Courses, My Cart, Checkout, Payment (simulated), My Orders | `/store` | Learner | `store` |

Both areas share one store (`domain/store.tsx`), saved in localStorage under `axle-ecommerce-v1` as before.
No backend: payment gateway, verification, invoice PDF and notifications are simulated.

## What changed from the source
- Paths: `/admin/*` → `/admin/commerce/*`, `/learn/*` → `/store/*`, `/on-hold/*` under the area it belongs to.
- Theme: the orange gradient primary is the approved blue primary (D-03); 243 hard-coded colours are design tokens.
- Layout and "View as" switch: replaced by the Axle KORP shell and its demo role control. The cart button and
  cart count are kept (header action and sidebar badge).
- `globals.css` focus and invoice-print rules: kept in `ecommerce.css`, scoped to this module.
- Page, domain and calculation code is otherwise unchanged. See DECISIONS.md D-16 and D-17.

`npm run check:calc` checks the pricing, coupon and GST formulas against the FRD examples (also part of `npm test`).
