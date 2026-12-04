# Keep warehouse submission errors beside Save

Create and edit failures currently render above the form. On a short screen, the message can be outside the visible scroll area while the Save button is in view.

WarehouseManagementDialog submits CreateWarehouse or UpdateWarehouse for the selected restaurant or warehouse. The resolvers enforce restaurant inventory permissions, normalize input and check uniqueness. The UI already maps errors through getInventoryActionErrorMessage, holds unsaved field values, and refetches the selected restaurant's warehouse list following successful saves.

- Put create and edit request errors in the form above its submit button. Associate the message with that button and return focus there after the request finishes. Preserve draft fields on failure, clear the previous error on a new attempt or when leaving the form, and keep the existing success and delete feedback.
- Verify one rejected update followed by a successful retry at 320 × 420 px. Verify visible feedback, unchanged draft values and correct update payload. Run component tests, inventory P1, lint, GraphQL checks and production build.
