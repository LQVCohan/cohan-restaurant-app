# Separate the two stock indicators

StorageManagement derives shortages from ingredients and reserved-adjusted stock in the selected warehouse. The Sắp hết card counts the whole shortage list, including everything counted by Hết hàng. IngredientList filters its own results and does not call the unused parent search prop.

- Count positive availability at or below the alert threshold in Sắp hết. Count zero or negative availability in Hết hàng. Keep the shortage list and its receive actions available for both groups.
- Remove the unused parent search wiring while retaining the same unfiltered ingredients query and preserving local search.
- Extend the Chromium warning scenario to verify disjoint counts, stable warnings across list search and updated counts after receiving stock. Run the targeted component tests, GraphQL checks, lint and build.
