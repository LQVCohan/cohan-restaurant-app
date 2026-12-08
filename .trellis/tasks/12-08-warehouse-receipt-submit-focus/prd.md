# Keep keyboard focus on quick receipt submit while waiting

The quick receipt replaces the focused submit button with a natively disabled state during a request. Browsers can move focus away, leaving keyboard users to find the button again after a recoverable response.

- Keep the same button focusable during a request and expose its disabled state to assistive technology. The existing submit guard handles repeated activation from the button or form.
- Preserve the disabled appearance in QuickStockModal.scss and the native disabled state for an empty form in QuickStockModal.jsx.
- Extend the existing partial receipt browser test. Hold the response, check that the button is still focused and reported disabled, press Enter again, then release the response. Check that Enter retries only the unfinished row.
- The overview still calls the guarded ReceiveStock resolver through Apollo. StockMovement and StockItem writes, receipt keys, validation and warehouse scoping stay outside this UI change.

Run scoped Vitest, warehouse Chromium, lint, GraphQL checks and build.
