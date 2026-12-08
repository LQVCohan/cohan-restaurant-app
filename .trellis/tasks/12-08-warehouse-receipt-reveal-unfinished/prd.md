# Reveal unfinished lines after a partial stock receipt

When the searched line succeeds and a hidden line fails, a receipt of at least four remaining lines can show no matching results after the request. Clear the local name filter in QuickStockModal when the stock overview confirms a partial receipt. Show unfinished selected rows and preserve all remaining edits and selections.

The overview maps selected lines to the existing Apollo ReceiveStock mutation. The guarded resolver writes StockMovement and StockItem, and the overview returns confirmed IDs to QuickStockModal to remove them. The change is limited to local filter state. Mutation data, warehouse scope and receipt keys stay intact.

Extend the existing manager-inventory-count.spec.js partial receipt case with five rows. Submit two chosen rows while only the successful line matches the filter. Confirm the remaining failed selection is visible and retry sends only that line to the same warehouse. Run scoped Vitest, Chromium, GraphQL validation, lint and build.
