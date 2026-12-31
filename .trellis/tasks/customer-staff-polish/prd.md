1. AppRouter.jsx defers secondary routes. RestaurantMenu.jsx should query publicRestaurant by ID and service time before discovery. Preserve publicRestaurant scope, ordering permissions and error fallback. Avoid favorites on direct menu. Verify entry JS and GraphQL requests.
2. Reduce repeated copy in MobileHome.jsx, RestaurantMenu.jsx, TableBooking.jsx, CartPage.jsx and CheckoutPage.jsx. Make restaurant names wrap. Preserve booking, cart holds, pricing and payment state.
3. StaffLayout.jsx and ordering, attendance, kitchen, schedule pages: make controls visible earlier. Preserve roles, shifts, alerts, real time and actions.
4. Shared CSS loaded by main.jsx for focus, typography, buttons, table readability, dialogs and dark surfaces. Keep role-specific colors. Test changes with targeted Vitest, GraphQL checks, production build and Chromium at 320/390/1366 including dark theme. No publish or live writes.

Implementation and review

- AppRouter defers secondary routes under Suspense. Keep fonts in index.html to avoid a rejected lazy CSS preload when the font service is unavailable.
- Direct menu links keep serviceAt and bypass discovery. A missing restaurant falls back to search. Preserve manual selection, reservation draft, cart scope and role checks.
- ServiceWorkspace.css shares typography, focus rings, table readability, dialog scrolling, mobile attendance totals and dark checkout styling. Manager dark mode still follows its existing setting.
- Tested with simulated users and GraphQL responses. No production transactions, live subscriptions or full auth audit.
- index.html
- src/components/Customer/ForYou/ForYouTypographyPolish.scss
- src/components/Customer/Homepage_Client/MobileHome.jsx
- src/components/Customer/OrdersManagement/OrdersPage.scss
- src/components/Customer/OrdersManagement/OrdersPagePolish.scss
- src/components/Customer/RestaurantMenu/RestaurantMenu.jsx
- src/components/Customer/RestaurantMenu/RestaurantMenu.scss
- src/components/Customer/TableBooking/TableBooking.jsx
- src/components/Customer/TableBooking/TableBooking.scss
- src/components/Login.scss
- src/components/Staff/StaffAttendancePage.jsx
- src/components/Staff/StaffKitchenPage.jsx
- src/components/Staff/StaffKitchenPage.test.jsx
- src/components/Staff/StaffOrdering.jsx
- src/components/Staff/components/StaffSchedulePage.jsx
- src/layouts/StaffLayout.jsx
- src/main.jsx
- src/pages/CartPage.jsx
- src/pages/CheckoutPage.jsx
- src/routes/AppRouter.jsx
- src/styles/Dashboard.scss
- src/styles/Globals.scss
- src/styles/ServiceWorkspace.css
- tests/e2e/smoke/customer-staff-polish.spec.js
- tests/e2e/smoke/fixtures.js

Verification

- Production build, conflict scan, git diff checks, schema and 741 GraphQL operations passed. Targeted Vitest passed 87 tests and Chromium passed 14 smoke tests.
- Nine screens at 320, 390 and 1366 pixels had no document overflow. Desktop decoded JS changed from 4,497,460 bytes to 1,239,614 on home and 1,280,141 on linked menu. Measurements used isolated browser contexts.
- ESLint on edited JS and JSX reported 0 errors and 12 hook dependency warnings. Large chunks and Sass deprecation warnings remain. Full suites and live payment flows were not run.
