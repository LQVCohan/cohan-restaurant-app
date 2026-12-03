# Inventory document reconciliation

The closed count opens a long list of identical forms, including already matched documents. Search and filters are absent and local edits appear as if already saved.

StockMovement persists document metadata. The inventoryDocumentMovements resolver reads the selected restaurant, warehouse and count period with STOCK_READ. ReconcileStockMovementDocument writes validated status and document metadata with STOCK_WRITE. InventoryAuditTab uses the existing Apollo operations.

- InventoryAuditTab will prioritize outstanding movements, support status and text search, paginate the movements loaded by the existing query, and retain drafts while changing results. Saved values determine status badges, filters and counts.
- Keep existing action permissions and date scope. Show the existing query limit when reached and keep loading, error and empty states distinct.
- Adjust the audit styles for compact controls and mobile page scrolling. Extend the inventory browser tests to cover locating and saving a discrepant document and checking it in the matched list.
