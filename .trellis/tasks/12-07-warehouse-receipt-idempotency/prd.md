# Prevent duplicate stock receipts after a lost response

The overview keeps unfinished draft rows and retries them. A committed ReceiveStock request can lose its response, leaving a row eligible to retry even though the quantity and movement were already saved.

- Add an optional receipt key to the GraphQL operation. Keep one key per ingredient and warehouse scope for the lifetime of a receipt launched from the overview. Keep other callers compatible.
- Use the built-in unique movement ID to identify a keyed receipt. Record its payload fingerprint and the stock increment in the same MongoDB transaction. A replay with an identical payload returns the current stock. If an already recorded key carries different details, reject it with a message suitable for the receipt dialog.
- Test sequential replay, concurrent duplicate insertion handling, changed details, permission and older callers. Simulate a successful stock write followed by a lost response in Chromium and verify the retry uses the original key with no additional stock.
- Run targeted backend and frontend tests, GraphQL checks, production build and Chromium inventory P1. Receipt keys are held within the open dialog. Persistence across reloads and other quick receipt entry points are outside scope.
