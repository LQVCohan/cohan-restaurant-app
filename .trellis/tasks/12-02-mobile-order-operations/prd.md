# Mobile order workflow

The manager order page places four equally prominent actions above search. Secondary actions and empty counters take space before the first order. The existing restaurant-scoped ordersByRestaurantNow query and Order/OrderItem models supply active order status, order cards and the computed priority queue. Layout changes reuse the existing calculations, controls and permission checks.

- OrderManagementCore and its stylesheet bring search, branch and status forward, keep Kitchen and New Order visible, and group History, Advance Orders, Settings and CSV. Surface reset only when filters are active. Keep the priority shortcut and counts for statuses with matching orders.
- Update the order component tests for progressive disclosure and existing actions. Reconcile existing discount metadata assertions with the current localized history output and source module.
- Compare mobile layout in Chromium with the same mocked orders and exercise filter/reset, priority, secondary actions and kitchen. Run order tests, GraphQL checks and production build. Keep order status rules, filtering scope, mutations, permissions and theme design intact.

## Verification

The production build, order tests, changed-code component tests, schema and operation validation, and browser checks passed. The [session journal](../../workspace/codex/2026-12-02-mobile-order-operations.md) records the before/after layout and workflows exercised.
