# Keep unfinished lines after a partial stock receipt

The warehouse overview sends one ReceiveStock mutation per selected ingredient. The resolver writes the stock increment and its movement in a transaction. A mixed result leaves successful lines in the draft, so a retry can submit them again. A query refresh error can also obscure mutations that already succeeded.

- In StorageManagement.jsx, prepare all mutation variables before sending any request. Use settled mutation results to return confirmed ingredient IDs and an outcome message to the receipt. Refresh the overview independently of the mutation outcome.
- In QuickStockModal.jsx and its SCSS, discard confirmed lines from the active draft and leave other row values and receipt fields intact. Place submission feedback by the submit button and associate it with the button.
- In manager-inventory-count.spec.js, reject one of two rows on the first save, then verify a retry from the same mobile dialog submits only the remaining row. Run the storage component tests, Chromium inventory P1, lint, GraphQL checks and production build.

The scope is the receipt launched from the warehouse overview. The server mutation contract and request idempotency for unresolved transport failures are outside this change.
