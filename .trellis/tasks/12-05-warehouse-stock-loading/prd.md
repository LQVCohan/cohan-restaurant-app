# Keep stock warnings tied to the selected warehouse

StorageManagement interprets a missing stock response as an empty list. On a warehouse switch, the dashboard can temporarily show every ingredient as short or out of stock. Failed requests are indistinguishable from zero inventory in the overview.

The active Warehouses response defines the selected scope. StockItems and StockMovements use restaurant and warehouse variables in Apollo, and the resolvers enforce restaurant inventory read permission. Stock availability subtracts reservations before the dashboard applies ingredient thresholds.

- Derive the effective warehouse from the active list before querying stock. Wait for a warehouse before sending warehouse-scoped queries.
- Keep shortage counts and receipt actions unavailable while the relevant data is loading or has failed. Show plain loading and failure feedback, with verified stock counts after loading.
- Exercise a delayed warehouse switch and a failed stock request in Chromium. Run targeted storage component tests, inventory P1, lint, GraphQL checks and a production build.
