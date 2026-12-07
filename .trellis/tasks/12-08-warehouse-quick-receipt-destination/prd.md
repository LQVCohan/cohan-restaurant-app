# Show the destination warehouse in quick receipts

QuickStockModal is shared by overview alerts, ingredient cards and supply cards. These callers already have the warehouse used for their existing mutations. The selected warehouse appears outside the modal and is hidden when the receipt is open.

- Show the destination name and available code beside the persistent footer actions, including after partial receipt feedback. Associate it with the submit button.
- Use the saved receipt scope in StorageManagement.jsx, the existing effective warehouse in IngredientList.jsx and the scoped warehouse in SupplyList.jsx. QuickStockModal.jsx and its SCSS render the label.
- Test a non-default destination and a partial retry at 320 px in manager-inventory-count.spec.js. Verify that the displayed warehouse matches submitted IDs. Run the storage component suite, GraphQL checks, lint and production build.
