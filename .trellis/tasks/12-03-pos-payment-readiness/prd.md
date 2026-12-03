# POS payment readiness

The regular checkout button is enabled whenever the POS has items. On click, RightPanel checks draft and service status, requires a restaurant on the current table and calls preparePayment through PosContext. POS order state comes from the restaurant-scoped active table and grouped-order queries. The payment modal and payment mutations independently enforce server-side permissions and payment readiness.

- Derive the button and its adjacent status message from the same existing conditions in RightPanel.jsx. Explain the next action for a draft or a dish still in service, and show the missing restaurant context when applicable. Keep the existing successful payment entry and separate payment-request actions.
- Style the status next to the order actions. Extend the existing POS smoke to exercise an unsaved draft, saved dishes in preparation, and unlocking payment when the received order items are served. Verify no payment submission in this test.
- Record the scope and checks in the project logs.
