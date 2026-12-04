# Explain warehouse retirement beside each warehouse

Warehouse management labels the action as deletion, although DeleteWarehouse marks the record inactive. Errors appear above the list and the last active warehouse restriction is available only in a disabled button tooltip.

Header supplies the restaurant's active warehouses. WarehouseManagementDialog sends DeleteWarehouse, which enforces inventory permission and checks stock and the active warehouse count before setting isActive to false. The dialog then refetches the active list and switches to another warehouse if needed.

- Rename the interface action and its confirmation to retirement. Expose the last active warehouse explanation beside its row.
- Give the existing guard failures stable codes. Display those errors by the affected row and bring the message into view, with a general fallback for unrelated failures.
- Verify backend guard codes, the last active warehouse explanation, and the rejected retirement at 320 × 420 px. Run the focused component and resolver tests, inventory P1, lint, GraphQL checks and production build.
