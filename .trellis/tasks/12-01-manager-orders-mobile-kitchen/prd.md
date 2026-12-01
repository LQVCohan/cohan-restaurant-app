# Manager orders, phase 4

Keep essential order filters and the priority queue easy to reach on phones. Make the kitchen screen usable by touch in portrait and short landscape. Use independent kitchen station and item status controls, oldest orders first, and keep order list filter selections when exiting. A station or item filter only affects the kitchen preview. The full order dialog and item update snapshot must still use all order items.

The Order and OrderItem models supply scoped order batches and item station/status via ordersByRestaurantNow and its existing resolver. The page renders filtered cards and calls the existing order actions and useOrderManagement item-status handler behind scoped GraphQL guards. Queries, mutations and permission rules keep their contracts.

- OrderManagementCore.jsx separates view state, makes phone order filters collapsible, and compacts kitchen controls.
- OrderManagement.scss and OrderKitchenModeFix.css handle touch, reflow and scroll. OrderCard.jsx and OrderCard.scss use native item/detail controls in the kitchen. ItemModal.jsx places the existing item dialog above the full-screen workspace.
- OrderManagement.test.jsx verifies filter isolation and complete order detail.
- Run focused Vitest, GraphQL checks, build and Chromium with mock orders.

## Verification

- 46 order tests passed. The pre-existing discount metadata source assertions were excluded. The 21 affected tests and the 12 page tests passed on subsequent focused runs. The full repository suite was not run.
- Conflict scan, GraphQL schema and 740 frontend operations, and the final production build passed.
- Chromium with mocked GraphQL passed at 320×640, 390×844, 667×375 (landscape), 768×1024, and 1440×900. Checked visible phone filters, station and item status filters, 44px touch targets, short viewport scrolling, item dialogs, full order details, and keyboard return. No live orders were mutated.
