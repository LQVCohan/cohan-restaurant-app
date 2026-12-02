# Manager UI foundation validation

Continue draft PR #1533 on top of the manager dashboard, orders and tables updates already on main. The draft gives primary buttons white text on a gradient whose theme tokens become light in dark mode. It also defines light-only control and table surfaces. Chromium reproduced poor contrast on the shared primary-button rule.

ManagerLayout loads the foundation into the manager shell. Header toggles the existing theme through the body class, and the shared manager palette supplies foreground and surface tokens. The change is at this CSS boundary. Page components retain their existing Apollo operations, server-side scoping, and actions.

- Update ManagerUiFoundationV2.css to pair shared surfaces and foreground colors in both themes and strengthen visible keyboard focus.
- Fix the finance header, filter and card surfaces in FinanceDashboardPolishPriority.scss where the legacy light palette collided with dark text overrides. FinanceDashboard consumes GetFinanceDashboard through useFinance. No query or data transformation changes.
- Add Chromium regression coverage for dark-mode button and finance heading contrast, plus visible keyboard focus. Verify the shared controls in Chromium and smoke-test Dashboard, Orders, Staff, Schedules, Finance and Tables at desktop and phone widths using mocked responses.
- Run conflict, GraphQL, build and relevant component checks. Record results and any gaps in the Trellis journal.

- Pin the CI frontend runner to Ubuntu 24.04 so the locked Playwright version can install Chromium. The Ubuntu 26.04 runner currently fails before the browser tests.

Production data, server contracts, and deployment are outside this task.

## Verification

Production build, lint, conflict scan, 741 static GraphQL operations, 63 targeted component tests, five Playwright tests and 36 responsive route checks passed. All 16 failures from the broader component run also reproduced on main. See the [session journal](../../workspace/codex/2026-12-02-manager-ui-foundation.md) for commands, coverage and results.
