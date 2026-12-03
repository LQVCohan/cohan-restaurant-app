# Integrate all open restaurant pull requests

Integrate #1480, #1491, #1533 and #1535–#1539 on main, preserving the parent-child POS relationship and resolving the overlap in logs and payment settings. Keep the platform payment identifier out of restaurant settings, retain branch-specific credential handling and validate the protected staff QR entry.

Before main is updated, verify the combined tree with a build, GraphQL validation, component tests and browser smoke. Start with the existing baseline test failures and bring their fixtures and assertions into line with the live screens. Keep the checklist export guard and the schedule override rule intact. Record original failures and the combined results in the project logs.
