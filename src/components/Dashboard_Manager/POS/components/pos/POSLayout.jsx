import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Lock, Store, Unlock } from "lucide-react";
import { useNotification } from "@/hooks/useNotification";
import styles from "./POSLayout.module.scss";
import LeftPanel from "./LeftPanel";
import CenterPanel from "./CenterPanel";
import RightPanel from "./RightPanel";
import PosMenuAvailabilityRealtimeNotice from "./PosMenuAvailabilityRealtimeNotice";
import PosReservationRealtimeNotice from "./PosReservationRealtimeNotice";
import PosFutureReservationWatcher from "./PosFutureReservationWatcher";
import PosNotificationCenter from "./PosNotificationCenter";
import DiscountCouponDock from "./DiscountCouponDock";
import PosDiscountSummaryOverlay from "./PosDiscountSummaryOverlay";
import ThirdPartyShippingPanel from "./ThirdPartyShippingPanel";
import TransferQueueBell from "./TransferQueueBell";
import TableOrderSplitDock from "./TableOrderSplitDock";
import PosProvider, { usePos } from "../../../../../context/PosContext";
import { AuthContext } from "../../../../../context/AuthContext";
import useManagerRestaurantSelection from "../../../../../hooks/useManagerRestaurantSelection";

const POS_PANELS = [
  { id: "tables", label: "Bàn" },
  { id: "menu", label: "Thực đơn" },
  { id: "order", label: "Đơn" },
];

function POSContent({ activePanel, onSelectPanel, orderLines, orderButtonRef }) {
  return (
    <div className={styles.shell}>
      <nav className={styles.panelSwitcher} aria-label="Khu vực bán hàng">
        {POS_PANELS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            ref={id === "order" ? orderButtonRef : undefined}
            aria-controls={`pos-panel-${id}`}
            aria-pressed={activePanel === id}
            onClick={() => onSelectPanel(id)}
          >
            {label}
            {id === "order" && orderLines > 0 && (
              <span className={styles.panelCount} aria-label={`${orderLines} dòng món`}>
                {orderLines}
              </span>
            )}
          </button>
        ))}
      </nav>

      <section
        id="pos-panel-tables"
        aria-label="Bàn và kênh bán"
        className={styles.leftCol}
        data-pos-active={activePanel === "tables"}
      >
        <div className={styles.card}>
          <LeftPanel />
        </div>
      </section>

      <section
        id="pos-panel-menu"
        aria-label="Thực đơn"
        className={styles.centerCol}
        data-pos-active={activePanel === "menu"}
      >
        <div className={styles.card}>
          <CenterPanel />
        </div>
      </section>

      <section
        id="pos-panel-order"
        aria-label="Đơn hiện tại"
        className={styles.rightCol}
        data-pos-active={activePanel === "order"}
      >
        <div className={styles.card} style={{ position: "relative" }}>
          <RightPanel />
          <DiscountCouponDock />
          <ThirdPartyShippingPanel />
          <PosDiscountSummaryOverlay />
        </div>
      </section>
    </div>
  );
}

function RestaurantBar({
  restaurantId,
  restaurantOptions,
  selectedRestaurantId,
  selectedRestaurant,
  isLocked,
  lockError,
  onRestaurantChange,
  onToggleLock,
  showSplitAction = false,
  notificationCenter = null,
}) {
  return (
    <div className={styles.restaurantBar}>
      <div className={styles.restaurantBarInfo}>
        <div className={styles.restaurantHead}>
          <span className={styles.restaurantBarLabel}>
            <Store size={16} /> Nhà hàng POS
          </span>
          <span
            className={`${styles.statusBadge} ${isLocked ? styles.badgeLocked : styles.badgeLive}`}
          >
            <CheckCircle2 size={13} />
            {isLocked ? "Nhà hàng đã khóa" : "POS đang hoạt động"}
          </span>
        </div>

        <select
          className={styles.restaurantSelect}
          aria-label="Nhà hàng POS"
          title={restaurantOptions.find((item) => String(item.id) === String(selectedRestaurantId))?.name}
          value={selectedRestaurantId}
          onChange={onRestaurantChange}
          disabled={isLocked}
        >
          <option value="">-- Chọn nhà hàng --</option>
          {restaurantOptions.map((restaurant) => (
            <option key={restaurant.id} value={restaurant.id}>
              {restaurant.name}
              {restaurant.city ? ` - ${restaurant.city}` : ""}
            </option>
          ))}
        </select>
        <div className={styles.restaurantHint}>
          Đang chọn: <strong>{selectedRestaurant?.name || "Chưa chọn"}</strong>
        </div>
        {lockError && (
          <div className={styles.restaurantHint} role="alert">
            {lockError}
          </div>
        )}
      </div>

      <div className={styles.restaurantActions}>
        <TransferQueueBell restaurantId={restaurantId} />
        {notificationCenter}
        {showSplitAction && <TableOrderSplitDock />}
        <button
          type="button"
          className={`${styles.lockButton} ${isLocked ? styles.locked : ""}`}
          onClick={onToggleLock}
          disabled={!restaurantId}
        >
          {isLocked ? <Unlock size={15} /> : <Lock size={15} />}
          {isLocked ? "Đổi nhà hàng" : "Khóa nhà hàng"}
        </button>
      </div>
    </div>
  );
}

function ActivePOS({ restaurantBarProps, restaurantId }) {
  const { currentOrder, loadPaymentRequestToPOS } = usePos();
  const { showNotification } = useNotification();
  const [activePanel, setActivePanel] = useState("tables");
  const orderButtonRef = useRef(null);

  const handleOpenPayment = async (orderId) => {
    if (!orderId) return;
    const result = await loadPaymentRequestToPOS({ orderId, orderType: "dine_in" });
    if (!result.success) {
      showNotification(result.message, "error");
      return false;
    }

    setActivePanel("order");
    orderButtonRef.current?.focus();
    return true;
  };

  return (
    <>
      <RestaurantBar
        {...restaurantBarProps}
        showSplitAction
        notificationCenter={
          <PosNotificationCenter
            restaurantId={restaurantId}
            onOpenPayment={handleOpenPayment}
          />
        }
      />
      <PosMenuAvailabilityRealtimeNotice restaurantId={restaurantId} />
      <PosReservationRealtimeNotice restaurantId={restaurantId} />
      <PosFutureReservationWatcher />
      <POSContent
        activePanel={activePanel}
        onSelectPanel={setActivePanel}
        orderLines={currentOrder.length}
        orderButtonRef={orderButtonRef}
      />
    </>
  );
}

export default function POSLayout() {
  const { user } = useContext(AuthContext) || {};
  const {
    restaurantOptions,
    selectedRestaurantId,
    setSelectedRestaurantId,
    selectedRestaurant,
    loading,
  } = useManagerRestaurantSelection();

  const lockKey = useMemo(
    () => `pos_locked_restaurant_id:${user?.id || "anonymous"}`,
    [user?.id],
  );

  const [isLocked, setIsLocked] = useState(false);
  const [lockError, setLockError] = useState("");

  useEffect(() => {
    if (!restaurantOptions.length) {
      setSelectedRestaurantId("");
      setIsLocked(false);
      return;
    }

    const hasOption = (id) =>
      restaurantOptions.some((restaurant) => restaurant.id === String(id));
    const storedId = localStorage.getItem(lockKey);
    const requestedId = new URLSearchParams(window.location.search || "").get(
      "restaurantId",
    );
    const currentIsValid = selectedRestaurantId && hasOption(selectedRestaurantId);
    const storedIsValid = storedId && hasOption(storedId);
    const requestedIsValid = requestedId && hasOption(requestedId);

    if (storedId && !storedIsValid) localStorage.removeItem(lockKey);

    if (currentIsValid) {
      const locked =
        storedIsValid && String(storedId) === String(selectedRestaurantId);
      if (storedIsValid && !locked) localStorage.removeItem(lockKey);
      setIsLocked(Boolean(locked));
      return;
    }

    if (requestedIsValid) {
      setSelectedRestaurantId(String(requestedId));
      setIsLocked(false);
      return;
    }

    if (storedIsValid) {
      setSelectedRestaurantId(String(storedId));
      setIsLocked(true);
      return;
    }

    setSelectedRestaurantId(
      restaurantOptions.length === 1 ? restaurantOptions[0].id : "",
    );
    setIsLocked(false);
  }, [restaurantOptions, lockKey, selectedRestaurantId, setSelectedRestaurantId]);

  const restaurantId = selectedRestaurantId || null;

  const handleRestaurantChange = (event) => {
    setSelectedRestaurantId(event.target.value);
    setLockError("");
    setIsLocked(false);
    localStorage.removeItem(lockKey);
  };

  const handleToggleLock = () => {
    if (!restaurantId) {
      setLockError("Vui lòng chọn nhà hàng trước khi khóa POS.");
      return;
    }

    setLockError("");

    if (isLocked) {
      localStorage.removeItem(lockKey);
      setIsLocked(false);
      return;
    }

    localStorage.setItem(lockKey, restaurantId);
    setIsLocked(true);
  };

  const restaurantBarProps = {
    restaurantId,
    restaurantOptions,
    selectedRestaurantId,
    selectedRestaurant,
    isLocked,
    lockError,
    onRestaurantChange: handleRestaurantChange,
    onToggleLock: handleToggleLock,
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <style>{`[class*="transferReviewPanel"]{display:none!important;}`}</style>
        <RestaurantBar {...restaurantBarProps} />
        <div className={styles.emptyState}>Đang tải nhà hàng POS...</div>
      </div>
    );
  }

  if (!restaurantId) {
    return (
      <div className={styles.page}>
        <style>{`[class*="transferReviewPanel"]{display:none!important;}`}</style>
        <RestaurantBar {...restaurantBarProps} />
        <div className={styles.emptyState}>
          Vui lòng chọn nhà hàng để mở POS.
        </div>
      </div>
    );
  }

  return (
    <PosProvider key={restaurantId} restaurantId={restaurantId}>
      <div className={styles.page}>
        <style>{`[class*="transferReviewPanel"]{display:none!important;}`}</style>
        <ActivePOS
          restaurantBarProps={restaurantBarProps}
          restaurantId={restaurantId}
        />
      </div>
    </PosProvider>
  );
}
