# Focus the invalid field in quick stock receipts

QuickStockModal validates the draft before converting it to the existing inventory mutation payload. A native date constraint can intercept the submit, and the custom validator focuses quantity even when another field is invalid.

- Use the existing validator to focus the first invalid field and keep the optional section open while errors are present. Retain calendar constraints and handle partially entered dates.
- Associate date errors with their field. Keep per-row date and supplier inputs available after a partial save leaves one row in a receipt opened with several rows.
- Verify that a past expiry reopens the details, focuses the date and prevents the mutation, and that correcting it permits saving at 320 px. Run the storage component suite, GraphQL validation, lint and build.
