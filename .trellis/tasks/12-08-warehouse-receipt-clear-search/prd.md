# Clear quick receipt search in one action

Receipt search currently depends on manual deletion or a browser-provided clear control. The footer review action serves a different purpose and targets the first hidden selected row.

- Update QuickStockModal.jsx and QuickStockModal.scss to provide a labeled clear button beside a filled search. Return focus to the search, restore the full list and preserve receipt edits and selections.
- Keep the control within the viewport at 320 px. Apply the same behavior when there are no results. Hide the clear button when the field is empty.
- Extend the existing manager-inventory-count.spec.js scenario to cover touch and keyboard clearing, focus and draft retention.
- The search stays local to QuickStockModal callers in storage overview, ingredients and supplies. The submit path still calls the existing Apollo mutation and guarded receipt resolver that writes StockItem and StockMovement. Changes to inventory writes, GraphQL payloads and filters besides receipt search are out of scope.

Run the inventory Chromium scenario, storage Vitest tests, conflict check, lint, GraphQL validation and the production build. Update the project logs after verification.
