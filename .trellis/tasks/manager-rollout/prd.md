ManagerLayout routes and existing hooks provide scoped data. Preserve permissions, actions, notifications, data and mobile access. No API or schema changes.
1. Sidebar.jsx and Sidebar.test.jsx expose reservation review via allowedPages from ManagerLayout.jsx. Header.jsx and Styles/HeaderShellFix.scss keep catalog action in header, show search shortcut, keep long results readable.
2. OrderManagementCore, TableManagement, MenuManagement, POSLayout: reduce toolbar footprint and handle long names.
3. StaffHeader, CustomerManagement, Storage Header: remove repeated summaries and tighten controls.
4. FinanceDashboard, ManagerAnalyst, ReportsManagement: shorten heading text and make filters and charts easier to scan.
Verify with targeted Vitest, schema checks, Vite build and Chromium at 1024, 1366, 1920, recording real destination and overflow.
Use existing stylesheet entry points Order/OrderManagement.scss, Table/TableManagementFinalQC.scss and POS/components/pos/POSLayout.module.scss. Preserve stacked POS at 1024px. Use extra room for tables and search. Keep advanced order menu usable when expanded.
Use shared/ManagementPageHeader/ManagementPageHeader.jsx and .scss for long branch labels. Update StorageManagement.test.jsx for the shorter scope explanation.
