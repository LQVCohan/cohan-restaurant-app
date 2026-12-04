# Fold currency settings in the warehouse header

The mobile header always displays separate rows for currency and the manual exchange rate above the stock overview. Restaurant and warehouse selection establish the scope of everyday stock operations.

StorageManagement passes useRestaurantCurrency values and handlers to Header. The hook reads RestaurantCurrencySettings and persists through UpdateRestaurantCurrency, which uses the existing restaurant permissions and updateRestaurant resolver. Warehouse and restaurant filtering use their existing independent handlers.

- Keep both scope selectors visible and use a native disclosure for the currency controls in Header.jsx. Display the active currency in the summary while closed. Keep the existing currency options, validation and save handlers inside.
- Style the disclosure in Header.scss and adjust the warehouse filter grid in StorageWideLayout.css. Preserve keyboard use and readable controls on phones and desktops.
- Verify mobile disclosure, save payload and closing in manager-inventory-count.spec.js. Run the storage and currency hook tests, inventory Chromium tests, lint, GraphQL checks and production build. Changes to permissions and currency persistence are outside scope.
