# Show the scope of warehouse overview counts

The Ingredients resolver sorts active ingredients by name and supports requesting up to 500 rows. The manager overview passes a limit of 200 through Apollo, then derives the stock lookup, counts and shortage alerts from those rows. The total card currently looks complete even when there are additional ingredients.

- In StorageManagement.jsx, request one additional ingredient to detect truncation. Use at most 200 IDs for the stock lookup and its existing calculations. Show a scope note and relabel the total card only when an additional ingredient exists. Display a dash while the ingredient total is unavailable. Scope the all-clear message to the checked rows.
- Connect IngredientList's existing refresh callback to the useIngredients mutation refresh so a membership change reloads the overview when the two query limits differ.
- In StorageManagement.scss, place the note below the existing cards across both mobile columns. Associate it with the KPI region using aria-describedby.
- Exercise exactly 200 rows and more than 200 in StorageManagement.test.jsx. In manager-inventory-count.spec.js, verify that the note wraps at 320 px and the extra ingredient is outside the stock lookup. Move one ingredient to the trash and verify the UI returns to the complete 200-row state.
- Run focused Storage Vitest and Chromium inventory P1, lint, GraphQL checks and a production build.

Calculating complete counts for all ingredients, changing inventory filters and changing the backend contract are outside this task.
