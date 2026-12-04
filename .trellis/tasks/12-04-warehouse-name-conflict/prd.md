# Explain warehouse name conflicts at the field

The warehouse model has a unique restaurant and name index. CreateWarehouse and UpdateWarehouse normalize duplicate database keys into a GraphQL error message without a code, so the dialog displays generic submit feedback.

- Add a stable duplicate warehouse name code to the shared resolver error mapping. Preserve the existing message, authorization, and uniqueness constraint.
- Read the code through getGraphQLErrorCode in WarehouseManagementDialog. Show an accessible field error at Tên kho, move focus there when it is available, and retain the entered code and address. Keep the existing inline required-name validation and the general form-level error path.
- Verify the code from both mutations in the existing backend resolver suite. Verify one rejected duplicate edit followed by a successful corrected edit at 320 × 420 px in Chromium. Run focused backend and component tests, inventory P1, lint, GraphQL checks and production build.
