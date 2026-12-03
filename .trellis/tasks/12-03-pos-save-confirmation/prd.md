# POS save confirmation

RightPanel validates the table/customer and uses PosContext.saveOrderSafe. useOrderManagement and its legacy hook normalize lines into grams or portions before submitting CreateOrderForTable or CreateOffPremiseOrder. Existing server guards enforce restaurant scope, order permissions and inventory. The current confirmation lists every draft quantity as a count, installs a global Enter handler, and shows transient toasts on errors.

- Simplify OrderConfirmModal and its stylesheet to show the destination, draft items with units, total, and explicit save/cancel actions. Use the native dialog for focus, keyboard isolation and viewport layout. Preserve the delivery context and block closing while saving.
- Keep errors visible inside the confirmation and guard duplicate submissions in RightPanel. Reuse quantity formatting between confirmation and order rows.
- Prevent a malformed line from being silently omitted, and separate a failed post-save table refresh from a failed create response in useOrderManagementLegacy. Preserve mutation shapes and server validation.
- Extend the mobile POS smoke to check explicit keyboard actions, visible weight, retained draft on a rejected save, successful save and the submitted grams. Record the checks and the preceding main CI.
