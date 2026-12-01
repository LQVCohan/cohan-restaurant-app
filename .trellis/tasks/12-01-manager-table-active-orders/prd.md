# Manager tables and reservations, phase 3

Table cards and floor-map details show service status but offer no path to the current order. Add a secondary action to those existing views for occupied and payment-pending tables when the manager can access orders.

The `Order` model tracks table IDs, batch kind, payment, and status. The existing `activeTableSessionOrders` query checks `order.read` for the restaurant, scopes the table and its merge sources, and excludes completed, paid and future reservation orders. Query it once when the action opens. Open the existing `orderId` deep link immediately for one result, offer order links for multiple results, and show an empty or retry state otherwise. The existing order detail query checks access again.

- `ManagerLayout.jsx` passes the existing orders-page permission through `TableManagementSettingsEntry.jsx` and observes React Router navigation alongside manager navigation events.
- `TableManagement.jsx` opens the lookup from list cards, restores the saved branch when returning, and passes the action to `TableActionsLiteModal.jsx` for map details. The details dialog saves any draft before switching.
- `TableActiveOrdersDialog.jsx` supplies the lookup, single-order routing and chooser. Its SCSS reuses manager theme tokens. Verify permissions, table and restaurant scope, empty results, and single or multiple results in focused component tests.
- Run targeted Vitest tests, schema and operation validation, the production build, and responsive Chromium checks with mocked GraphQL.

No backend contracts, payment actions, or reservation policies change.

## Verification

- Passed 50 focused frontend tests and 25 backend tests for restaurant access and active reservation order visibility.
- Passed schema and operation validation for 741 static operations and the conflict-marker check. ESLint reported no errors and one existing hook-dependency warning in `ManagerLayout.jsx`.
- Passed the production build and six Chromium checks from 375 to 1440 pixels in light and dark themes with mocked GraphQL. Checks covered keyboard navigation, direct order links, the multi-order chooser, empty and error/retry states, branch selection, return navigation, touch targets, and chooser text contrast.
- The full test suites and live restaurant data were outside this verification.
