# Find lines by name in a long quick stock receipt

QuickStockModal lists all receipt rows in a single scroll area. Managers editing long shortage receipts cannot jump to a named item. The existing selected flags drive validation and mutation payload, and field refs support focus and date validation.

- Add a name search in QuickStockModal.jsx when four or more lines remain. Match Vietnamese names with and without diacritics. Keep hidden fields mounted so draft values, selection and date validity are preserved.
- Show the result count and clarify that explicit submission still applies to all selected rows. Reveal hidden errors before focusing. Enter while filtering moves between visible inputs and does not implicitly save the entire receipt.
- Verify one filtered edit, hidden error focus, retained values and the correct mutation on a 320 px viewport. Run storage Vitest, Chromium inventory P1, GraphQL checks, lint and production build.
