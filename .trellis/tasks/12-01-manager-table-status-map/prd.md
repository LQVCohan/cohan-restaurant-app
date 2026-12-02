# Manager tables and reservations, phase 1

Add a read-only floor map to the existing table page. Show table code, explicit operational status, and a dated reservation marker independently. Keep the selected floor and filters when reading the map. Buttons open the existing table detail. Unplaced or overlapping points remain accessible outside the map; no coordinates are invented.

Flow: the Table model persists positions and operational states; floor layout holds fixtures. The restaurant-scoped tables resolver computes effective state separately from the next reservation snapshot. useTableManagement already queries both, and useFloorManagement supplies saved layout. TableManagement passes those results into the map and opens the existing detail dialog. No mutation, permission, schedule or check-in rules change.

- TableManagement.jsx adds map/list switching and passes the current scoped data.
- TableStatusMap.jsx and TableStatusMap.scss render printable text labels, a legend and a scrollable schematic using saved positions.
- TableManagement.test.jsx verifies the map uses independent states and existing detail opening.
- Run focused tests, schema and operation validation, a production build and responsive browser checks with mock GraphQL.

The reservation priority queue and a direct link to the active order belong to later phases.

## Verification

- Passed 17 tests across the table manager, settings entry and table management hook.
- Passed the production build, schema validation and validation of 740 static frontend GraphQL operations.
- Verified the production build in Chromium at widths from 375 to 1440 pixels in light and dark themes. Mock GraphQL data covered floor switching, operational status alongside reservation details, overlapping positions, keyboard access to table details and scrolling on a phone-sized viewport.
