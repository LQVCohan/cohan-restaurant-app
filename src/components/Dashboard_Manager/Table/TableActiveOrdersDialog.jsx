import React, { useEffect } from "react";
import { gql, useQuery } from "@apollo/client";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Modal from "@/components/common/Modal";
import { getTableDisplayCode } from "@/utils/tableManagementDisplay";
import "./TableActiveOrdersDialog.scss";

const ACTIVE_TABLE_ORDERS = gql`
  query ManagerActiveTableOrders($restaurantId: ID!, $tableId: ID!) {
    activeTableSessionOrders(restaurantId: $restaurantId, tableId: $tableId) {
      orders {
        id
        orderCode
        tableCode
      }
    }
  }
`;

const orderHref = (restaurantId, orderId) =>
  `/manager?${new URLSearchParams({ restaurantId, orderId })}#orders`;

export default function TableActiveOrdersDialog({ table, restaurantId, onClose }) {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useQuery(ACTIVE_TABLE_ORDERS, {
    variables: { restaurantId, tableId: table.id },
    fetchPolicy: "no-cache",
    notifyOnNetworkStatusChange: true,
  });
  const orders = data?.activeTableSessionOrders?.orders || [];
  const singleOrderId = !loading && !error && orders.length === 1 ? orders[0].id : null;

  useEffect(() => {
    if (singleOrderId) navigate(orderHref(restaurantId, singleOrderId));
  }, [navigate, restaurantId, singleOrderId]);

  const tableCode = getTableDisplayCode(table);
  const accessDenied = error?.graphQLErrors?.some(({ extensions }) =>
    ["FORBIDDEN", "UNAUTHENTICATED"].includes(extensions?.code));

  return (
    <Modal
      isOpen
      size="sm"
      onClose={onClose}
      className="tm-active-orders-dialog"
      title={tableCode ? `Đơn đang phục vụ · Bàn ${tableCode}` : "Đơn đang phục vụ"}
    >
      {loading || singleOrderId ? (
        <p role="status">{singleOrderId ? "Đang mở chi tiết đơn…" : "Đang tìm đơn đang phục vụ…"}</p>
      ) : error ? (
        <>
          <p role="alert">{accessDenied
            ? "Bạn không có quyền xem đơn đang phục vụ tại cơ sở này."
            : "Chưa tải được đơn đang phục vụ. Vui lòng thử lại."}</p>
          {!accessDenied && (
            <button type="button" className="tm-active-order-button" onClick={() => void refetch().catch(() => {})}>
              Thử lại
            </button>
          )}
        </>
      ) : orders.length === 0 ? (
        <p role="status">Bàn này hiện không có đơn đang phục vụ.</p>
      ) : (
        <ul aria-label="Chọn đơn đang phục vụ">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={orderHref(restaurantId, order.id)}>
                <strong translate="no">{order.orderCode || "Mở chi tiết đơn"}</strong>
                {order.tableCode && <span>Bàn {order.tableCode}</span>}
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
