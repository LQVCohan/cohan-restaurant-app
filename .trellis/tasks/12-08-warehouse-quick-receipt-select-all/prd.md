# Preselect all lines from the warehouse alert action

WarehouseStatus passes every shortage to the existing receipt from the Nhập tất cả action. The shared QuickStockModal starts multi-row forms with every checkbox unchecked. This adds a tap for every item even when the manager chose to receive all.

- Have StorageManagement.jsx opt into preselection for the overview receipt. QuickStockModal.jsx honors it only on draft initialization and describes how to exclude items. Other callers retain the existing defaults.
- Keep individual opt-out, required quantity and price validation, and the existing filtered payload and partial retry.
- Extend the mobile warehouse P1 case to verify preselection and partial retry. Exercise opt-out and the filtered payload in QuickStockModal.test.jsx. Exercise existing modal tests, lint, GraphQL validation and production build.
