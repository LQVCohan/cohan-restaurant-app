# Warehouse form feedback and return focus

The create and edit form reports an empty name above the form, which can be outside the visible part of the scrollable dialog. Removing the form after cancel or save takes away the focused button without returning focus to the action that opened it.

Header opens WarehouseManagementDialog in the selected restaurant. The dialog trims the name, sends CreateWarehouse or UpdateWarehouse and refetches the scoped warehouses. The backend checks inventory write permission and rejects missing names.

- Announce a missing name next to the field, link the error to the input, and move focus to the field on invalid submission. Keep the entered code and address and clear the error after the user supplies a name.
- Return keyboard focus to the Add or Edit button after cancel or successful save when that button is still present. Keep the existing mutation, selection, permission and dialog dismissal flows.
- Verify cancel, whitespace validation, correction, and successful edit at 320 × 420 px. Run the warehouse and stock component tests, inventory P1, lint, GraphQL validation and production build.
