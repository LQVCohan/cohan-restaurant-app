# Show the warehouse scope after a successful retirement

WarehouseManagementDialog displays a generic success message and picks a replacement from the previous list. StorageManagement already reconciles the selected warehouse against the active list returned by the server.

The dialog sends DeleteWarehouse. The resolver enforces warehouse retirement rules and marks the record inactive. Warehouses is then refetched for the selected restaurant, providing the active list used by StorageManagement and its stock query.

- Keep selection reconciliation in StorageManagement. In the dialog's success confirmation, name the retired warehouse and the warehouse currently selected from the refreshed list.
- Move focus to the success confirmation so it can be read without searching the dialog.
- Verify retiring an unselected warehouse keeps scope, then retiring the selected warehouse switches to the remaining active one. Run focused component tests, Chromium inventory P1, lint, GraphQL checks and production build.
