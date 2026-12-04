# Warehouse file actions on phones

The shared warehouse header hides the template and import labels on phones. At 320 px each action consumes a full row, and an icon alone gives little indication of what the button does.

StorageManagement passes the selected tab's registered actions from IngredientList, SupplyList, or RecipeList to the header. The template downloads an XLSX file in the browser. The import button opens the existing file picker and any selected file goes through the existing validation and GraphQL mutations. The header already checks write permissions and busy state.

- Update Header.jsx and Header.scss to keep visible names and put the template and import buttons side by side on phones. Keep Excel and CSV grouped and give all five actions at least 44 px of height in the phone layout.
- Keep the current handlers, button order, desktop layout and permission checks. File parsing and backend contracts are outside this task.
- Add a Chromium regression in manager-inventory-count.spec.js for labels and spacing at 320 px, template download, and keyboard access to the file picker. Run the inventory P1 suite, storage component tests, lint, GraphQL checks and production build.
