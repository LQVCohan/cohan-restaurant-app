# Guide selection before submitting a quick stock receipt

The footer currently submits when no rows are selected, raises a validation error and focuses the first row of the full receipt. A single unselected row can still show the label Nhập kho ngay.

- In QuickStockModal.jsx make Chọn mặt hàng a navigation action when the receipt contains rows but none are selected. Focus the first visible checkbox without changing the selection. Clear the query only when it yields no matches.
- Reuse the same focus behavior when form submission reaches the existing selection validation guard. The pending submit action stays disabled and keeps its focus behavior.
- Extend the existing manager-inventory-count.spec.js search case and the QuickStockModal component suite. Cover a filtered match, zero matches and a single unchecked row. Verify no fetch is sent until a row is selected.
- Callers, warehouse permissions, payloads and StockItem and StockMovement writes through the guarded ReceiveStock mutation are outside scope.

Run scoped Vitest, Chromium, lint, GraphQL checks and build.
