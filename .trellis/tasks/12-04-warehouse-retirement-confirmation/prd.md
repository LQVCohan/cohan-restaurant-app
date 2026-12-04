# Confirm the warehouse and consequence before retirement

The current inventory screen uses a browser confirm prompt. The application cannot control its content hierarchy, initial focus or mobile layout.

WarehouseManagementDialog sends DeleteWarehouse and refetches the selected restaurant's warehouses. The resolver verifies inventory permission, checks stock and the remaining active warehouse count, and marks the warehouse inactive.

- Use the existing native modal pattern in WarehouseManagementDialog.jsx with a compact layout in its SCSS. Identify the warehouse by name and code, and explain that it leaves the active list.
- Focus Cancel initially. Cancel and Escape must return focus to the triggering row without sending a mutation. Keep dismissal unavailable during submission and preserve row feedback and server guard behavior.
- Update the existing Chromium retirement flow to verify cancellation, target, one explicit submission and the row-level response at 320 × 420 px. Run focused component tests, inventory P1, lint, GraphQL checks and a production build.
