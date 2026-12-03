# Quick receipt from stock warnings

The warehouse warning opens using overlapping hover and click state. Its only action preloads every flagged ingredient, adding work when a manager needs to replenish one item.

StorageManagement reads Ingredients and warehouse-scoped StockItems, derives available quantity after reservations, and renders WarehouseStatus. The existing QuickStockModal validates the selected ingredients and StorageManagement sends ReceiveStock, which checks STOCK_WRITE and records StockItem and StockMovement in a transaction.

- Make the warning an explicit disclosure for touch and keyboard. Constrain the toolbar and row buttons so mobile width does not depend on the panel content. Show out-of-stock items first and expose a single-row receipt action with an accessible name. Keep the existing batch entry available and write actions permission-gated.
- Reuse the QuickStockModal and existing receipt payload. Cover touch, keyboard, exact ingredient selection and read-only access with focused tests. Verify mobile layout and the production build.
