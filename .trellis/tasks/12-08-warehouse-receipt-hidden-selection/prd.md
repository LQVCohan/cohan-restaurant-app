# Show selected receipt lines outside search results

QuickStockModal can keep selected rows hidden while searching. The submit action shows the total number but the number hidden by search is invisible when the user reaches the footer.

- Show the selected hidden count beside the submit action and include it in the accessible description of the submit button.
- Provide a review action that clears the filter and focuses the first previously hidden selected checkbox. Keep the underlying draft and selection intact.
- Extend the mobile receipt search case to verify the count and focus when two selected rows are hidden, and hide the message when all selections are visible. Run storage Vitest, Chromium inventory P1, GraphQL checks, lint and production build.
