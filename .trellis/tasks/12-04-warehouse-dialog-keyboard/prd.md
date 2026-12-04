# Keyboard focus in the warehouse dialog

The warehouse overlay declares itself modal but leaves focus on its launch button and the background controls available to keyboard navigation.

Header supplies warehouse scope to WarehouseManagementDialog. Its existing CreateWarehouse, UpdateWarehouse and DeleteWarehouse mutations follow the restaurant-level inventory permissions and refetch the scoped warehouse list.

- Use the browser modal dialog pattern already used in POS. Move focus inside on opening, let the browser make the background inert, and restore focus to the original button on close.
- Preserve the close button, Escape and backdrop dismissal, including the existing busy guard. Preserve the mobile bottom sheet, scrollable form and list, and all business actions.
- Update the dialog tests for the browser API and verify native focus and dismissal in Chromium. Run the inventory P1 group, warehouse component tests, lint, GraphQL validation and production build.
