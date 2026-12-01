# Manager orders, phase 5

Use the manager sage surfaces and text tokens in the order workspace. Preserve operational warning and danger colors and make age labels readable even with user-selected colors. The route's CSS currently forces light surfaces while inheriting dark text tokens. Extend the order detail portal, its action dialog, and order toasts to both themes.

Distinguish pending branch selection, initial loading, refresh, no branch, no matching filters, no active orders, and actionable load errors. The scoped ordersByRestaurantNow query resolves order/item records through the existing restaurant permissions. Refresh preserves successful results within the same branch only. The guarded Apollo mutations provide order changes, remote confirmation/rejection, and print job results. A print payload with ok:false is a business failure even when GraphQL returns HTTP success. Give action feedback after confirmed mutation results and keep data refresh errors in the list.

- OrderManagementCore.jsx and OrderManagement.scss handle data states, controls and notifications.
- OrderCard.jsx, OrderManagerColorPolish.css, OrderModal.jsx and OrderManagerModalTheme.css improve readable waiting badges, pending and printing feedback and portal surfaces.
- ManagerSageSurfaceOverrides.css uses the shared palette for the list, cards and portal toast placement.
- OrderManagement.test.jsx and OrderModal.test.jsx verify state and action behavior.
- Run focused Vitest, GraphQL validation, production build and browser smoke against mocked data.

## Verification

- 49 Order Management tests passed. The discount metadata test file was excluded because two source assertions already fail on main. The full repository suite was not run.
- Conflict markers and GraphQL schema and operation checks passed, including 740 frontend operations.
- Chromium with mocked GraphQL passed at 390×844 and 1440×900 in both themes. It covered initial error and retry, filtered empty and reset, print rejection and success, status mutation feedback and refresh retaining the loaded list.
- Contrast of the sampled order title, wait badge, customer/round labels, item price and primary controls was at least 4.83:1 in light mode and 7.29:1 in dark mode. No live orders or printers were used.
- The final production build passed.
