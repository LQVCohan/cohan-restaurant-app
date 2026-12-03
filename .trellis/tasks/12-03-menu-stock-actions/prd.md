# Report a dish sold out and resume sale

Manager cards currently require opening the general status menu for both actions. MenuItem.status persists independently from recipe inventory. The existing scoped, audited toggleMenuItemStatus mutation updates the card and refetches the list. Public menu queries include manually sold-out items and the QR menu button respects the shared availability helper. Order hydration validates the stored item status for the selected branch and the order also checks inventory before it can be submitted.

- Add a direct action in MenuItemCard's grid and compact layouts. Report sold out while available, resume from manual sold-out when the current inventory allows it, and show the existing inventory entry when ingredient stock blocks reopening. Keep the general status menu for other statuses and reuse the existing mutation and per-item pending state.
- Apply the same availability and visibility rules to both the draft and confirmed QR menus. Sold-out dishes remain visible with a disabled action. Refresh the confirmed QR menu after a failed submission while retaining the cart.
- Update the manager card and QR experience tests for permissions, pending state, stock conditions and customer visibility. Run existing focused frontend/backend tests, schema validation, build and browser smoke.
