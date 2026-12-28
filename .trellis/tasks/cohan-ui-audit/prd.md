# UI audit
1. AppRouter.jsx passes review children that ManagerLayout.jsx ignores. Resolve both aliases through the hash registry. Preserve manager/admin roles, reservation.read and the restaurant-scoped pendingReservationChanges query. Verify reload and sidebar navigation.
2. MobileHome.jsx sends a category to a menu that ignores it. Use SearchPage q through useSearch and category.name matching. Cover special characters in MobileHome.test.jsx.
3. Reserve space for the floating assistant in CartPage.scss and allow Login.jsx descriptions to wrap in MobileAuthTableExperience.css and MobileCustomerExperienceQc.css (remove the two-line clamp). Check 320 and 390 px and desktop.
No backend, schema, auth changes or publishing. Run targeted Vitest, npm run check:graphql, npm run build and Chromium smoke checks.
Add tests/e2e/smoke/ui-audit.spec.js for direct review routes, category navigation and mobile geometry using the existing GraphQL fixtures.
Verified 46 Vitest tests, 5 Playwright tests, production build, conflict markers, schema and 741 operations. No live API writes or full API suite.
