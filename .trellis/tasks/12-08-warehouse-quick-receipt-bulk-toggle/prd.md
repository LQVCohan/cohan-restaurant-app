# Toggle all lines in a quick stock receipt

QuickStockModal preselects every row when opened from the warehouse alert. A long receipt still requires individual deselection to receive only a small subset. Its selected flags already drive validation and the mutation payload.

- Add a single all/none action for multiple remaining rows in QuickStockModal.jsx and keep it usable at 320 px using QuickStockModal.scss.
- Preserve each draft field when changing selection. Keep individual checkboxes and the existing filtered payload.
- Exercise both bulk actions, draft retention and exclusion of unchecked rows in QuickStockModal.test.jsx. Verify the mobile control in the existing warehouse partial receipt case. Run storage component checks, Chromium inventory P1, GraphQL validation, lint and build.
