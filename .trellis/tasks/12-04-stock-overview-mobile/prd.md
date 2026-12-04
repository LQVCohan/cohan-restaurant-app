# Compact warehouse overview on phones

At 320 px the warehouse overview gives most of each card's width to its icon, spacing and padding. The labels and help text wrap after nearly every word, pushing the stock warning farther down. The fixed minimum width on the header title clips the subtitle on narrow screens.

The existing Ingredients, Warehouses and warehouse-scoped StockItems queries provide the overview data in StorageManagement. StockItems provide available stock after reservations. The cards derive counts from that data and update after the existing quick receipt flow refetches stock.

- Adjust the card markup in StorageManagement.jsx and its spacing and grid in StorageWideLayout.css. Keep four cards with two per row on phones and a full row on wide desktops. Keep the label and explanation readable across the card, with the value and decorative icon on a shared row on phones. Let the header subtitle wrap within its available width.
- Keep current counts, warning access and receipt behavior. Backend, permissions and theme are outside this change.
- Extend the existing mobile stock warning test in manager-inventory-count.spec.js to verify compact cards and values at 320 px, the layout at 390 px and 1440 px, and refreshed stock after a receipt.
- Run the storage component tests, Chromium inventory P1, lint, GraphQL checks and a production build.
