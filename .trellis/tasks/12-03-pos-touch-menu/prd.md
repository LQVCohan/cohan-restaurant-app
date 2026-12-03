# POS dish selection on touch screens

The current quick-add overlay requires hover and is nested inside a card that also acts as a button. It can add a weighted default at quantity one without eliciting the intended weight. POS uses the scoped MenuItem query and the inventoryStatus computed against the recipe/stock. PosContext passes the price and selected serving key into useOrderManagementLegacy.addToOrder for the draft. The existing order mutation validates and reserves inventory on save.

- Change CenterPanel.jsx and CenterPanel.module.scss to expose a visible native button for adding one priced standard portion, with a separate details target. Multiple variants, weighted items and items without a usable price use the existing configuration dialog. Preserve price zero when explicitly configured. Show sold-out status and prevent adding items with an exhausted inventory or sold-out status. Preserve live status handling.
- In MenuItemModal.jsx, give the existing dialog an accessible name and initial focus, restore focus on close, and preserve a missing price so it cannot appear as zero.
- Extend the existing POS smoke path to cover touch targets, keyboard focus, single-portion quick add, weighted and multi-variant choices, and disabled sold-out cards. Run the scoped component tests, GraphQL checks and a production build. Record the outcome in the project logs.
- Base this work on the mobile POS pull request so the menu can be exercised inside its new panel layout.

Public POS reviews identify ease of order entry and handheld operation as practical benefits. [Capterra user reviews](https://www.capterra.com/p/136301/Toast-POS/reviews/) · [Toast handheld order screens](https://support.toasttab.com/en/article/New-POS-Experience-Ordering-Screens)
