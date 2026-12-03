# Edit weighted dishes in the POS order draft

The POS menu opens a configuration dialog for dishes sold by weight. The order draft then exposes a quantity control with a minimum of one and whole-unit stepping for every line. Editing a 0.6 kg line therefore changes it to at least 1 kg. The existing PosContext and useOrderManagementLegacy already update kilogram quantities in tenths and save the resulting grams through the existing order mutation and server-side conversion/stock guards.

- Make RightPanel.jsx use 0.1 kg steps with a 0.1 kg minimum for draft lines with unit kg. Allow entering a weight with either comma or dot, preserve intermediate input until blur/Enter and restore the previous value if invalid or canceled. Continue using the existing draft update callback and show descriptive control labels. Keep whole units for dishes sold by the portion.
- Verify the real menu-to-draft exercise in the existing POS browser smoke. Add a 0.6 kg line, step down and up, type a replacement weight, reject an invalid entry and verify the ordinary portion step. Update the project logs.
