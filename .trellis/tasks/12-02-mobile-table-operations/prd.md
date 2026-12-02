# Find a table and open the right order on mobile

The manager tables header exposes several configuration actions and four KPI cards before the branch's working list. Floors use one button each above the search. The multi-order chooser shows codes but lacks time and a customer label to distinguish orders at the same table.

Manager scope and the existing Tables and Floors GraphQL operations supply the layout and list. Existing table status and permission gate open the chooser. The existing activeTableSessionOrders query checks order access for the selected restaurant and limits results to the table scope and active batches. Its Order type already supplies an order code, table code, timestamp and, when available, a note from the order itself. The existing deep link opens the order under the selected restaurant.

- TableManagement and its route stylesheet put the branch, search, floor and status before results. Group floor design, floor/table creation, 360 and type settings in a native disclosure. Keep the map, priority queue, order shortcut, and permissions. The queue uses space only when it has entries.
- TableManagementSettingsEntry forwards the existing authorized action directly to the page. The shared header keeps branch synchronization and names its branch selector. The global 3D launcher puts its existing entry inside the setup group.
- TableActiveOrdersDialog shows branch, timestamp and the order note when provided by the existing query and keeps direct navigation for a single order.
- Update the targeted component tests and use Chromium with mocked GraphQL on narrow and desktop widths. Compare search position and touch path from the previous revision. Verify a single order, multiple orders, and duplicate table codes across two branches.
- GraphQL schema, mutations, payment rules, and theme design are outside this change.

## Verification

The production build and targeted frontend/backend checks passed. The five Chromium widths and layout comparison are documented in the [session journal](../../workspace/codex/2026-12-02-mobile-table-operations.md).
