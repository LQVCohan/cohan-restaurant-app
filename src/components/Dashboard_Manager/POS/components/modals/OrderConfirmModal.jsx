import { useEffect, useId, useRef } from "react";
import { formatPrice, formatOrderItemQuantity } from "../../utils/format";
import cls from "./OrderConfirmModal.module.scss";

export default function OrderConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isSaving,
  error,
  orderType,
  orderCode,
  tableCode,
  newItems = [],
  totals,
  shippingInfo,
  deliveryCustomer,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return undefined;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isDelivery = orderType === "delivery";
  const isTakeaway = orderType === "takeaway";
  const customerName = shippingInfo?.fullName || deliveryCustomer?.fullName || deliveryCustomer?.name;
  const customerPhone = shippingInfo?.phone || deliveryCustomer?.phone;
  const address = shippingInfo?.address;
  const destination = isDelivery ? "Giao hàng" : isTakeaway ? "Mang đi" : `Bàn ${tableCode}`;
  const total = totals?.total ?? totals?.grandTotal ?? totals?.totals?.grandTotal ?? 0;

  return (
    <dialog
      ref={dialogRef}
      className={cls.modal}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!isSaving) onClose();
      }}
    >
      <header className={cls.header}>
        <h2 id={titleId}>Xác nhận lưu đơn</h2>
        <p>{destination}{orderCode && ` · ${orderCode}`}</p>
      </header>

      <div className={cls.body}>
        {(isDelivery || isTakeaway) && (customerName || customerPhone || address) && (
          <p className={cls.customer}>
            {[customerName, customerPhone, isDelivery && address].filter(Boolean).join(" · ")}
          </p>
        )}
        {deliveryCustomer?.conflict && (
          <p className={cls.customer}>Đơn sẽ lưu thông tin liên hệ mà không gắn hồ sơ khách hàng.</p>
        )}

        <h3>Món mới ({newItems.length})</h3>
        <ul className={cls.items}>
          {newItems.map((item, index) => (
            <li key={item._lineId || item.id || index}>
              <div>
                <strong>{item.name}</strong>
                {(item.method || item.cookingOption) && (
                  <small>{item.method || item.cookingOption}</small>
                )}
              </div>
              <span>{formatOrderItemQuantity(item)}</span>
            </li>
          ))}
        </ul>
      </div>

      <footer className={cls.footer}>
        <div className={cls.total}>
          <span>Tổng đơn</span>
          <strong>{formatPrice(total)}</strong>
        </div>
        {error && <p className={cls.error} role="alert">{error}</p>}
        <div className={cls.actions}>
          <button type="button" onClick={onClose} disabled={isSaving}>Quay lại</button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSaving || !newItems.length}
            aria-busy={isSaving}
          >
            {isSaving ? "Đang lưu…" : "Lưu đơn"}
          </button>
        </div>
      </footer>
    </dialog>
  );
}
