# Keep mobile warehouse tabs visible when alerts are open

The mobile toolbar reverses its DOM order and places the expandable shortage list above the tabs. Outside pointerdown closes that list before the target tab receives its click, which can move the tab. The mobile flex basis and tab sizing also place navigation far outside the visible portion of the toolbar.

- In StorageManagement.scss, use normal vertical DOM order and reset the horizontal flex basis at the mobile breakpoint. Keep the shortage list inline below its trigger.
- In Tabs.scss, render all four tabs in a two-column grid at the existing mobile breakpoint. Allow labels to wrap and retain at least 44 px per target.
- In manager-inventory-count.spec.js, verify all four tab targets fit within the 320 px viewport, then switch directly to Kiểm kê while the warning list is open. Verify the tab selects, the list closes and the appropriate stock request runs.
- Validate the mobile flow in Chromium, the storage component suite, lint, GraphQL checks and the production build. Inventory data and permissions are outside this change.
