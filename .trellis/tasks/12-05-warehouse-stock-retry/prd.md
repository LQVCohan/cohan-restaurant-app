# Retry the warehouse stock summary

The stock overview shows a load failure without a recovery action. Users can reload the page or change tabs, which can interrupt the current workflow.

StorageManagement reads Warehouses, Ingredients and StockItems through Apollo. Their existing refetch operations keep the current restaurant, warehouse and filters. Resolver permissions and stock calculations are outside this change.

- Add a retry button alongside the failure in WarehouseStatus. Retry the failed queries in StorageManagement. Display loading during the retry and recover to the existing result or failure state.
- Verify keyboard activation, pending feedback and correct stock scope after recovery at 320 px. Run storage component tests, Chromium inventory P1, lint, GraphQL checks and a production build.
