# Manager tables and reservations, phase 2

Managers currently need to inspect individual tables for cleaning and near-term arrivals. Add a compact priority list above the floor controls, using manager theme tokens, explicit labels and touch-friendly controls.

The table and reservation models store operational status and scheduled arrival. The scoped `tables` resolver supplies effective table status and a reservation snapshot with arrival and grace times. `useTableManagement` already requests both and polls every 30 seconds. Classification in the UI uses these timestamps for display without changing server policy, permissions or mutations. Opening an item calls the existing table detail handler.

- Show tables with a booking waiting during its existing grace period, then cleaning, then bookings within 30 minutes. Order waiting and upcoming bookings by arrival, and cleaning tables with a nearby booking before other cleaning tables.
- Show a single row per table, retaining the cleaning label and reservation time when both apply. Display the location and any applicable hold deadline. A booking falls out of the queue after its grace period.
- Follow the selected restaurant and floor. Keep the queue independent of table search and status filters, in both list and map views. Show four rows initially and provide a way to expand the rest.
- TableManagement.jsx supplies floor scope, grace deadline and the existing detail action. TablePriorityQueue.jsx and TablePriorityQueue.scss implement the queue. TableManagement.test.jsx covers classification, ordering, floor scope, expanded items and the detail action.
- Run targeted Vitest tests, GraphQL and conflict checks, the production build, and responsive Chromium verification with mocked GraphQL.

Historical no-shows and direct links to an active order are outside this phase.

## Verification

- Passed 19 tests across table management, its settings entry and the table-management hook. The component tests cover the 30-minute boundary, arrival and expiry while the page stays open.
- Passed ESLint for the touched JSX files, conflict-marker and GraphQL checks (740 static operations), and the production build.
- Verified widths from 375 to 1440 pixels in Chromium with mocked GraphQL in light and dark themes. Checks covered restaurant and floor changes, map and list views, list expansion, touch target sizes, keyboard focus and opening table details.
- The full test suites and live reservation data were outside this verification.
