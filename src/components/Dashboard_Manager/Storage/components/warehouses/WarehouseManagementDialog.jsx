import React, { useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation } from "@apollo/client";
import {
  Archive,
  CheckCircle2,
  Hash,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Warehouse,
  X,
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { hasAnyPermission } from "@/utils/frontendPermissionAccess";
import { getGraphQLErrorCode } from "@/utils/graphqlErrorUtils";
import { getInventoryActionErrorMessage } from "@/utils/inventorySupplySupplierPrintErrorMessages";
import {
  CREATE_WAREHOUSE,
  WAREHOUSES_QUERY,
} from "../../graphql/inventory.gql";
import {
  DELETE_WAREHOUSE,
  UPDATE_WAREHOUSE,
} from "../../graphql/warehouse.gql";
import "./WarehouseManagementDialog.scss";

const EMPTY_FORM = Object.freeze({ name: "", code: "", address: "" });
const LAST_WAREHOUSE_NOTICE = "Hãy thêm kho khác trước khi ngừng sử dụng kho hoạt động cuối cùng.";
const RETIREMENT_ERRORS = new Map([
  ["WAREHOUSE_HAS_STOCK", "Kho còn tồn hoặc hàng đang được giữ. Hãy chuyển hoặc xử lý hết hàng trước."],
  ["LAST_ACTIVE_WAREHOUSE", LAST_WAREHOUSE_NOTICE],
]);

const formatCreatedAt = (value) => {
  if (!value) return "Chưa xác định";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa xác định";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(date);
};

export default function WarehouseManagementDialog({
  open,
  onClose,
  restaurantId,
  warehouses = [],
  selectedWarehouseId = null,
  onSelectWarehouse,
}) {
  const { user } = useContext(AuthContext);
  const canWriteInventory = hasAnyPermission(user, [
    "inventory.write",
    "stock.write",
  ]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState(null);
  const [nameError, setNameError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [retirementId, setRetirementId] = useState(null);
  const dialogRef = useRef(null);
  const retirementDialogRef = useRef(null);
  const retirementTriggerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const nameInputRef = useRef(null);
  const formTriggerRef = useRef(null);
  const saveButtonRef = useRef(null);
  const retirementNoticeRef = useRef(null);
  const retirementResultRef = useRef(null);
  const nameErrorId = useId();
  const saveErrorId = useId();
  const retirementNoticeId = useId();
  const retirementTitleId = useId();
  const retirementDescriptionId = useId();

  const [createWarehouse, { loading: creating }] = useMutation(CREATE_WAREHOUSE);
  const [updateWarehouse, { loading: updating }] = useMutation(UPDATE_WAREHOUSE);
  const [deleteWarehouse, { loading: deleting }] = useMutation(DELETE_WAREHOUSE);
  const busy = creating || updating || deleting;
  const lastActiveWarehouse = warehouses.length === 1;
  const retirementWarehouse = warehouses.find((warehouse) => warehouse.id === retirementId);
  const retirementOpen = Boolean(open && retirementWarehouse && canWriteInventory);
  const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === selectedWarehouseId);
  const selectionReady = Boolean(selectedWarehouse || !warehouses.length);

  useEffect(() => {
    if (feedback?.warehouseId && !busy) {
      retirementNoticeRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [busy, feedback]);

  useEffect(() => {
    if (feedback?.showWarehouseScope && !busy && !retirementOpen && selectionReady) {
      retirementResultRef.current?.focus();
    }
  }, [busy, feedback, retirementOpen, selectionReady]);

  useEffect(() => {
    if (open) return;
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
    setNameError("");
    setSaveError("");
    setRetirementId(null);
    formTriggerRef.current = null;
  }, [open]);

  useEffect(() => {
    if (!open || formOpen || busy) return;
    const trigger = formTriggerRef.current;
    formTriggerRef.current = null;
    if (trigger?.isConnected) trigger.focus();
  }, [busy, formOpen, open]);

  useEffect(() => {
    if (busy) return;
    if (nameError) nameInputRef.current?.focus();
    else if (saveError) saveButtonRef.current?.focus();
  }, [busy, nameError, saveError]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return undefined;
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  useEffect(() => {
    const dialog = retirementDialogRef.current;
    if (!retirementOpen || !dialog) return undefined;
    const trigger = retirementTriggerRef.current;
    const parent = dialogRef.current;
    const closeButton = closeButtonRef.current;
    dialog.showModal();
    return () => {
      dialog.close();
      if (!parent?.isConnected || !parent.open) return;
      const focusTarget = trigger?.isConnected && !trigger.disabled ? trigger : closeButton;
      focusTarget?.focus({ preventScroll: true });
    };
  }, [retirementOpen]);

  if (!open) return null;

  const refetchQueries = [
    { query: WAREHOUSES_QUERY, variables: { restaurantId } },
  ];

  const resetForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setNameError("");
    setSaveError("");
  };

  const openForm = (trigger, warehouse) => {
    formTriggerRef.current = trigger;
    setFeedback(null);
    setNameError("");
    setSaveError("");
    setEditingId(warehouse?.id ?? null);
    setForm(warehouse ? {
      name: warehouse.name || "",
      code: warehouse.code || "",
      address: warehouse.address || "",
    } : EMPTY_FORM);
    setFormOpen(true);
    nameInputRef.current?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaveError("");
    const name = form.name.trim();
    if (!name) {
      setNameError("Vui lòng nhập tên kho.");
      nameInputRef.current?.focus();
      return;
    }

    setNameError("");
    setFeedback(null);
    const fields = {
      name,
      code: form.code.trim().toUpperCase() || null,
      address: form.address.trim() || null,
    };

    try {
      if (editingId) {
        await updateWarehouse({
          variables: { input: { id: editingId, ...fields } },
          refetchQueries,
          awaitRefetchQueries: true,
        });
        setFeedback({ tone: "success", message: "Đã cập nhật thông tin kho." });
      } else {
        const { data } = await createWarehouse({
          variables: {
            input: {
              restaurantId,
              ...fields,
              isActive: true,
            },
          },
          refetchQueries,
          awaitRefetchQueries: true,
        });
        const created = data?.createWarehouse;
        if (created?.id) onSelectWarehouse?.(created.id);
        setFeedback({ tone: "success", message: "Đã tạo kho mới." });
      }
      resetForm();
    } catch (error) {
      if (getGraphQLErrorCode(error) === "DUPLICATE_WAREHOUSE_NAME") {
        setNameError("Tên kho đã tồn tại trong nhà hàng này. Hãy nhập tên khác.");
        return;
      }
      setSaveError(getInventoryActionErrorMessage(
        error,
        editingId
          ? "Không thể cập nhật kho. Vui lòng thử lại."
          : "Không thể tạo kho. Vui lòng thử lại.",
      ));
    }
  };

  const handleRetire = async () => {
    const warehouse = retirementWarehouse;
    if (!warehouse || !canWriteInventory || busy || lastActiveWarehouse) return;

    setFeedback(null);
    try {
      const { data } = await deleteWarehouse({
        variables: { id: warehouse.id },
        refetchQueries,
        awaitRefetchQueries: true,
      });
      if (!data?.deleteWarehouse) throw new Error("Không tìm thấy kho cần ngừng sử dụng.");

      setFeedback({
        tone: "success",
        message: `Đã ngừng sử dụng kho “${warehouse.name}”.`,
        showWarehouseScope: true,
      });
      if (editingId === warehouse.id) resetForm();
    } catch (error) {
      setFeedback({
        tone: "error",
        warehouseId: warehouse.id,
        message: RETIREMENT_ERRORS.get(getGraphQLErrorCode(error)) || getInventoryActionErrorMessage(
          error,
          "Không thể ngừng sử dụng kho. Vui lòng thử lại.",
        ),
      });
    } finally {
      setRetirementId(null);
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="warehouse-manager-backdrop"
      aria-labelledby="warehouse-manager-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose?.();
      }}
    >
      <section className="warehouse-manager-dialog">
        <header className="warehouse-manager-dialog__header">
          <div>
            <p className="warehouse-manager-dialog__eyebrow">Phạm vi nhà hàng</p>
            <h2 id="warehouse-manager-title">Quản lý danh sách kho</h2>
            <p>
              Tạo và duy trì các kho dùng cho nhập hàng, kiểm kê và chuyển hàng nội bộ.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="warehouse-manager-icon-button"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng quản lý kho"
          >
            <X size={20} />
          </button>
        </header>

        <div className="warehouse-manager-dialog__body">
          <div className="warehouse-manager-summary">
            <span className="warehouse-manager-summary__icon" aria-hidden="true">
              <Warehouse size={20} />
            </span>
            <div>
              <strong>{warehouses.length}</strong>
              <span>kho đang hoạt động</span>
            </div>
            {canWriteInventory ? (
              <button
                type="button"
                className="sm-btn primary warehouse-manager-summary__action"
                onClick={(event) => openForm(event.currentTarget)}
                disabled={busy || !restaurantId}
              >
                <Plus size={17} /> Thêm kho
              </button>
            ) : null}
          </div>

          {feedback && !feedback.warehouseId ? (
            <div
              className={`warehouse-manager-feedback warehouse-manager-feedback--${feedback.tone}`}
              role={feedback.tone === "error" ? "alert" : "status"}
              ref={feedback.showWarehouseScope ? retirementResultRef : null}
              tabIndex={feedback.showWarehouseScope ? -1 : undefined}
            >
              {feedback.tone === "success" ? <CheckCircle2 size={17} aria-hidden="true" /> : null}
              <span>
                {feedback.message}
                {feedback.showWarehouseScope && selectedWarehouse && (
                  <> Kho đang chọn là “{selectedWarehouse.name}”.</>
                )}
              </span>
            </div>
          ) : null}

          {!canWriteInventory ? (
            <p className="warehouse-manager-readonly">
              Bạn đang xem danh sách kho. Cần quyền quản lý kho để tạo, sửa hoặc ngừng sử dụng.
            </p>
          ) : null}

          {formOpen && canWriteInventory ? (
            <form className="warehouse-manager-form" onSubmit={handleSubmit}>
              <div className="warehouse-manager-form__heading">
                <div>
                  <strong>{editingId ? "Sửa thông tin kho" : "Tạo kho mới"}</strong>
                  <span>Các trường mã kho và địa chỉ có thể để trống.</span>
                </div>
                <button type="button" className="sm-btn ghost" onClick={resetForm} disabled={busy}>
                  Hủy
                </button>
              </div>

              <div>
                <label>
                  <span>Tên kho *</span>
                  <input
                    ref={nameInputRef}
                    value={form.name}
                    onChange={(event) => {
                      const name = event.target.value;
                      setForm((current) => ({ ...current, name }));
                      setNameError("");
                    }}
                    maxLength={120}
                    autoFocus
                    disabled={busy}
                    aria-required="true"
                    aria-invalid={Boolean(nameError) || undefined}
                    aria-describedby={nameError ? nameErrorId : undefined}
                    placeholder="Ví dụ: Kho nguyên liệu khô"
                  />
                </label>
                {nameError && (
                  <p className="warehouse-manager-form__error" id={nameErrorId} role="alert">
                    {nameError}
                  </p>
                )}
              </div>

              <label>
                <span>Mã kho</span>
                <div className="warehouse-manager-input-icon">
                  <Hash size={16} aria-hidden="true" />
                  <input
                    value={form.code}
                    onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))}
                    maxLength={30}
                    disabled={busy}
                    placeholder="KHO-KHO"
                  />
                </div>
              </label>

              <label className="warehouse-manager-form__wide">
                <span>Vị trí / địa chỉ</span>
                <div className="warehouse-manager-input-icon">
                  <MapPin size={16} aria-hidden="true" />
                  <input
                    value={form.address}
                    onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
                    maxLength={240}
                    disabled={busy}
                    placeholder="Ví dụ: Tầng trệt, khu phía sau"
                  />
                </div>
              </label>

              <div className="warehouse-manager-form__actions">
                {saveError && (
                  <p className="warehouse-manager-form__error" id={saveErrorId} role="alert">
                    {saveError}
                  </p>
                )}
                <button
                  ref={saveButtonRef}
                  type="submit"
                  className="sm-btn primary"
                  disabled={busy || !restaurantId}
                  aria-describedby={saveError ? saveErrorId : undefined}
                >
                  {busy ? <Loader2 size={17} className="spin" /> : null}
                  {editingId ? "Lưu thay đổi" : "Tạo kho"}
                </button>
              </div>
            </form>
          ) : null}

          <div className="warehouse-manager-list" aria-label="Danh sách kho đang hoạt động">
            {warehouses.length ? (
              warehouses.map((warehouse, index) => {
                const selected = String(selectedWarehouseId) === String(warehouse.id);
                const rowError = feedback?.warehouseId === warehouse.id ? feedback.message : "";
                const notice = rowError || (canWriteInventory && lastActiveWarehouse ? LAST_WAREHOUSE_NOTICE : "");
                return (
                  <article
                    key={warehouse.id}
                    className={`warehouse-manager-row ${selected ? "is-selected" : ""}`}
                  >
                    <button
                      type="button"
                      className="warehouse-manager-row__select"
                      onClick={() => onSelectWarehouse?.(warehouse.id)}
                      aria-pressed={selected}
                    >
                      <span className="warehouse-manager-row__index">{index + 1}</span>
                      <span className="warehouse-manager-row__copy">
                        <strong>{warehouse.name}</strong>
                        <span>
                          {warehouse.code || "Chưa có mã"} · {warehouse.address || "Chưa cập nhật vị trí"}
                        </span>
                        <small>Tạo ngày {formatCreatedAt(warehouse.createdAt)}</small>
                      </span>
                      {selected ? <span className="warehouse-manager-row__badge">Đang chọn</span> : null}
                    </button>

                    {canWriteInventory ? (
                      <div className="warehouse-manager-row__actions">
                        <button
                          type="button"
                          className="warehouse-manager-icon-button"
                          onClick={(event) => openForm(event.currentTarget, warehouse)}
                          disabled={busy}
                          aria-label={`Sửa kho ${warehouse.name}`}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          className="warehouse-manager-icon-button warehouse-manager-icon-button--danger warehouse-manager-retire-button"
                          onClick={(event) => {
                            retirementTriggerRef.current = event.currentTarget;
                            setRetirementId(warehouse.id);
                          }}
                          disabled={busy || lastActiveWarehouse}
                          aria-label={`Ngừng sử dụng kho ${warehouse.name}`}
                          aria-describedby={notice ? retirementNoticeId : undefined}
                        >
                          <Archive size={17} aria-hidden="true" /> Ngừng sử dụng
                        </button>
                      </div>
                    ) : null}
                    {notice && (
                      <p
                        className={`warehouse-manager-row__notice${rowError ? " warehouse-manager-feedback--error" : ""}`}
                        id={retirementNoticeId}
                        role={rowError ? "alert" : undefined}
                        ref={rowError ? retirementNoticeRef : null}
                      >
                        {notice}
                      </p>
                    )}
                  </article>
                );
              })
            ) : (
              <div className="warehouse-manager-empty">
                <Warehouse size={28} />
                <strong>Nhà hàng chưa có kho</strong>
                <span>Hãy tạo kho đầu tiên để bắt đầu quản lý tồn.</span>
              </div>
            )}
          </div>
        </div>
      </section>
      {retirementOpen && (
        <dialog
          ref={retirementDialogRef}
          className="warehouse-manager-retirement-confirmation"
          role="alertdialog"
          aria-labelledby={retirementTitleId}
          aria-describedby={retirementDescriptionId}
          onCancel={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!busy) setRetirementId(null);
          }}
        >
          <h2 id={retirementTitleId}>Ngừng sử dụng kho?</h2>
          <p id={retirementDescriptionId}>
            <strong>
              {retirementWarehouse.name}{retirementWarehouse.code ? ` · ${retirementWarehouse.code}` : ""}
            </strong>{" "}sẽ rời danh sách kho đang hoạt động.
          </p>
          <div className="warehouse-manager-retirement-confirmation__actions">
            <button type="button" className="sm-btn secondary" disabled={busy} onClick={() => setRetirementId(null)}>
              Hủy
            </button>
            <button
              type="button"
              className="sm-btn primary"
              disabled={busy || lastActiveWarehouse}
              onClick={handleRetire}
            >
              {deleting ? "Đang xử lý…" : "Ngừng sử dụng"}
            </button>
          </div>
        </dialog>
      )}
    </dialog>,
    document.body,
  );
}
