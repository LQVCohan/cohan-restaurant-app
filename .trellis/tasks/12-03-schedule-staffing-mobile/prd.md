# Weekly staffing gaps on mobile

PR #1528 is in main. The weekly board's injected guidance counts CSS-marked cards and gives no direct action. The React schedule already computes staffing issues from the restaurant's assignment rows and staffing policy.

The Shift model stores employee assignment rows. The staffShifts resolver checks the restaurant and role, and GET_STAFF_SHIFTS and the scoped staff/policy queries provide data to ScheduleManagement. ScheduleManagement groups rows and builds existing staffing issue details. A gap shortcut should open the existing ShiftDetailModal and use the same permission checks and validated assignment mutations as opening a regular card.

- ScheduleManagement and its styles render one expandable weekly gap list, scoped to shifts visible in the current employment workspace, grouping all staffing reasons by shift. Replace the duplicated injected warning in scheduleManagerAdminPolish while retaining the empty state.
- ShiftDetailModalBase asks the shared Modal to focus the candidate heading on authorized shortcuts. Standard card clicks and view-only shortcuts still open the regular detail. Keep persistence, permissions and lifecycle rules unchanged.
- With authenticated sessions, reuse the scope loaded by AuthProvider so the schedule queries do not replace the same Apollo cache field with partial results. Keep the standalone fallback and admin restaurant query.
- Verify mobile width, selecting the correct shift, permitted and read-only entry points, and backlog/QA logs. Run focused component tests, the manager schedule Playwright suite, GraphQL checks and production build.
