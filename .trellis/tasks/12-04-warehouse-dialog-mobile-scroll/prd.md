# Scroll the warehouse form and list together

The warehouse management dialog has a viewport height cap and only the warehouse list scrolls. The inline create and edit forms are siblings above the scroll area, so their lower fields and submit button can be cut off on short phone viewports.

Header opens WarehouseManagementDialog with the selected restaurant and warehouses. The dialog sends CreateWarehouse, UpdateWarehouse or DeleteWarehouse and refetches Warehouses for that restaurant. The existing backend validates restaurant scope, inventory permissions and whether deletion is allowed.

- Put the summary, feedback, form and list in a single scrollable body in WarehouseManagementDialog.jsx and its SCSS. Keep the title and close button outside the scroll region and use the dynamic viewport height where supported.
- Keep the existing selection and permission checks, GraphQL behavior, form fields and dismissal rules.
- Verify an edit and list refresh at 320 × 420 px in the inventory P1 suite. Run the warehouse and storage component tests, lint, GraphQL validation and production build.
