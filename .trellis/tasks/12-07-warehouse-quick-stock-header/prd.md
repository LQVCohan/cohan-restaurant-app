# Make the quick stock receipt header fit on phones

The public tracking stylesheet is imported globally from index.css. Its mobile selector sets every button to full width, including the shared Modal close control, and its focus rule affects buttons on other pages. The QuickStockModal receives stock through existing GraphQL operations and needs no data changes for this fix.

- Scope the public tracking width and focus selectors to the tracking page. Keep its mobile action buttons full-width.
- In QuickStockModal.scss give the mobile close control a square 44 px target.
- In the inventory P1 test verify the title fits on one line, the close control fits in the dialog and has a 44 px target, and receipt submission after a partial result still works at 320 px.
- Run the storage and public tracking component tests, Chromium inventory P1, a mobile browser check of the tracking page, lint, GraphQL checks and production build.
