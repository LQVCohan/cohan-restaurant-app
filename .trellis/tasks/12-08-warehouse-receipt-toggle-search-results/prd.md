# Toggle only visible search results in a quick receipt

QuickStockModal keeps selection on all rows while filtering and validates the entire selected receipt on submit. Its bulk action currently changes hidden rows as well, making it hard to adjust a group of matches.

- Make the existing selection action apply to the current results while searching and position it beside the result count. Keep the full receipt action when search is cleared.
- Preserve selected flags, drafts and validation errors outside the filter. Hide the result action when no rows match. Saving still applies to all selected rows.
- Extend the mobile search test to select and deselect groups, verify the submit count preserves hidden selection, and exercise the existing saved payload at 320 px. Run Vitest, Chromium P1, lint, GraphQL checks and build.
