import React from "react";
import TableManagement from "./TableManagement";
import TableReservationTimingOverlay from "./TableReservationTimingOverlay";
import "./TableManagementSettingsEntry.scss";
import "./TableTypeManagementMobileFix.scss";

const TableManagementSettingsEntry = ({ canViewOrders, onOpenTableSettings }) => (
  <div className="tm-settings-page">
    <TableManagement canViewOrders={canViewOrders} onOpenTableSettings={onOpenTableSettings} />
    <TableReservationTimingOverlay />
  </div>
);

export default TableManagementSettingsEntry;
