# Find inventory count lines

The physical count table offers only pagination, while search applies to the separate stock reference table. The count summary also adds variances across incompatible units.

InventoryCount persists a warehouse snapshot. The restaurant-scoped inventoryCount resolver returns the period lines, then InventoryAuditTab renders them through Apollo. The same resolver validates and saves each count before a separate close operation posts adjustments.

- Add search by name, snapshot SKU or ingredient ID and filters for uncounted and discrepant lines before pagination. Use saved values for filters and progress. Keep unsaved edits available when changing filters and isolate edits across periods.
- Restrict the desktop table minimum width to desktop so the existing mobile rows and save controls fit on screen.
- Display discrepancy counts instead of summing unlike units. Keep the close condition based on all persisted lines and retain the existing GraphQL permissions and mutations.
- Extend the inventory component test for pagination, filters, zero, drafts and period switching. Run GraphQL validation and the production build.
