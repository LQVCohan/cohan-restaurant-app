import React, { useContext, useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, AlertTriangle, ChevronDown, Info } from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import {
  hasAnyPermission,
  NO_PERMISSION_MESSAGE,
} from "@/utils/frontendPermissionAccess";
import "./WarehouseStatus.scss";

const WarehouseStatus = ({ lowStockItems = [], onReceiveStock, statusMessage = "", onRetry }) => {
  const { user } = useContext(AuthContext);
  const warnings = Array.isArray(lowStockItems) ? lowStockItems : [];
  const isSafe = Boolean(statusMessage) || warnings.length === 0;
  const canWriteStock = hasAnyPermission(user, ["stock.write", "inventory.write"]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const dropdownId = useId();

  useEffect(() => {
    if (isSafe) setIsOpen(false);
  }, [isSafe]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  const closeAndRestoreFocus = () => {
    setIsOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const openReceipt = (items) => {
    if (!canWriteStock) return;
    closeAndRestoreFocus();
    onReceiveStock?.(items);
  };

  const orderedWarnings = isOpen
    ? [...warnings].sort((left, right) => Number(left.currentStock > 0) - Number(right.currentStock > 0))
    : [];

  if (statusMessage) {
    return (
      <div className="warehouse-status-wrapper unavailable">
        <div className="status-badge">
          <span className="stock-status-message" role="status">
            <Info size={18} aria-hidden="true" />
            <span className="status-text">{statusMessage}</span>
          </span>
          {onRetry && (
            <button type="button" className="sm-btn secondary stock-status-retry" onClick={onRetry}>
              Thử lại
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={`warehouse-status-wrapper ${isSafe ? "safe" : "warning"} ${isOpen ? "open" : ""}`}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (isOpen && event.key === "Escape") {
          event.stopPropagation();
          closeAndRestoreFocus();
        }
      }}
    >
      {isSafe ? (
        <div className="status-badge" aria-label="Kho ổn định">
          <CheckCircle2 size={18} className="icon safe-icon" aria-hidden="true" />
          <span className="status-text">Kho ổn định</span>
        </div>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className="status-badge"
          aria-expanded={isOpen}
          aria-controls={isOpen ? dropdownId : undefined}
          onClick={() => setIsOpen((value) => !value)}
        >
          <AlertTriangle size={18} className="icon warning-icon" aria-hidden="true" />
          <span className="status-text">{warnings.length} nguyên liệu cần bổ sung</span>
          <ChevronDown size={14} className="arrow-down" aria-hidden="true" />
        </button>
      )}

      {!isSafe && isOpen && (
        <div id={dropdownId} className="status-dropdown">
          <ul className="warning-list" aria-label="Nguyên liệu cần bổ sung">
            {orderedWarnings.map((item) => (
              <li key={item.id} className="warning-item">
                <div className="warning-item__details">
                  <strong className="item-name">{item.name}</strong>
                  <span className="item-stock">
                    {item.currentStock <= 0 ? "Hết hàng" : `Còn ${item.currentStock} ${item.unit || ""}`.trim()}
                  </span>
                </div>
                {canWriteStock && (
                  <button
                    type="button"
                    className="warning-item__action"
                    aria-label={`Nhập kho ${item.name}`}
                    onClick={() => openReceipt([item])}
                  >
                    Nhập
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="dropdown-footer">
            {canWriteStock ? (
              <button type="button" onClick={() => openReceipt(orderedWarnings)}>
                Nhập tất cả ({orderedWarnings.length})
              </button>
            ) : (
              <p className="text-xs text-secondary">{NO_PERMISSION_MESSAGE}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseStatus;
