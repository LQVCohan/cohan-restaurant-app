# Align warehouse overview ingredients and stock

The overview lists up to 200 ingredients sorted by name but reads warehouse stock independently by latest update. Older records for ingredients in the overview can be omitted and treated as zero.

The StockItems resolver accepts ingredientIds and filters before applying the limit. The stock model permits one row per warehouse and ingredient. InventoryAuditTab also consumes stock records, including rows outside the overview list.

- Use the existing ingredientIds argument for the overview stock query. Skip that query until the selected warehouse and the ingredient IDs are available.
- Preserve the unfiltered query when the inventory tab needs it and refresh both active stock views after write actions.
- Verify that an older stock row still contributes to the overview when recent unrelated rows fill the unfiltered page. Run focused component tests, Chromium inventory P1, lint, GraphQL checks, and production build.
