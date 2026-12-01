import React, { useEffect, useState } from "react";
import { AlarmClock, CalendarClock, ChevronRight, ClipboardList, Sparkles } from "lucide-react";
import { sortTableRowsByNumber } from "@/utils/tableManagementDisplay";
import "./TablePriorityQueue.scss";

const ARRIVAL_WINDOW_MINUTES = 30;
const PREVIEW_COUNT = 4;
const priorities = [
  { label: "Đã đến giờ hẹn", tone: "waiting", Icon: AlarmClock },
  { label: "Cần dọn", tone: "cleaning", Icon: Sparkles },
  { label: "Sắp đến giờ đặt", tone: "upcoming", Icon: CalendarClock },
];
const appointmentTime = new Intl.DateTimeFormat("vi-VN", {
  hour: "2-digit",
  minute: "2-digit",
});

function getPriorityItems(tables, now) {
  const items = sortTableRowsByNumber(tables).flatMap((table) => {
    const arrival = Date.parse(table.nextReservationAt);
    const graceEnds = Date.parse(table.reservationGraceEndsAt);
    const minutesUntilArrival = (arrival - now) / 60_000;
    const waiting = arrival <= now && (Number.isFinite(graceEnds)
      ? now <= graceEnds
      : table.reservationPhase === "waiting");
    const upcoming = minutesUntilArrival > 0 && minutesUntilArrival <= ARRIVAL_WINDOW_MINUTES;
    const cleaning = table.status === "cleaning";

    if (!waiting && !upcoming && !cleaning) return [];
    return [{
      table,
      rank: waiting ? 0 : cleaning ? 1 : 2,
      arrival: waiting || upcoming ? arrival : null,
      holdUntil: waiting && Number.isFinite(graceEnds) ? graceEnds : null,
    }];
  });
  return items.sort((left, right) => left.rank - right.rank ||
    (left.arrival ?? Number.MAX_SAFE_INTEGER) - (right.arrival ?? Number.MAX_SAFE_INTEGER));
}

function QueueTime({ timestamp }) {
  return <time dateTime={new Date(timestamp).toISOString()}>{appointmentTime.format(timestamp)}</time>;
}

export default function TablePriorityQueue({ tables, floorLabel, getFloorName, onOpenTable }) {
  const [now, setNow] = useState(Date.now);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const items = getPriorityItems(tables, now);
  const visibleItems = expanded ? items : items.slice(0, PREVIEW_COUNT);

  return (
    <section className="tm-priority" aria-labelledby="tm-priority-title">
      <header className="tm-priority__header">
        <div className="tm-priority__title">
          <ClipboardList size={20} aria-hidden="true" />
          <div>
            <h2 id="tm-priority-title">Ưu tiên xử lý</h2>
            <p>{floorLabel} · Lịch đặt trong {ARRIVAL_WINDOW_MINUTES} phút tới</p>
          </div>
        </div>
        {items.length > PREVIEW_COUNT && (
          <button
            type="button"
            className="tm-priority__toggle"
            aria-controls="tm-priority-list"
            aria-expanded={expanded}
            onClick={() => setExpanded((previous) => !previous)}
          >
            {expanded ? "Thu gọn" : `Xem tất cả ${items.length} bàn`}
          </button>
        )}
      </header>
      {items.length === 0 ? (
        <p className="tm-priority__empty">Hiện không có bàn cần ưu tiên.</p>
      ) : (
        <ol id="tm-priority-list" className="tm-priority__list" role="list">
          {visibleItems.map(({ table, rank, arrival, holdUntil }) => {
            const { label, tone, Icon } = priorities[rank];

            return (
              <li key={table.id}>
                <button
                  type="button"
                  className="tm-priority__item"
                  data-tone={tone}
                  onClick={() => onOpenTable(table)}
                >
                  <span className="tm-priority__icon"><Icon size={17} aria-hidden="true" /></span>
                  <span className="tm-priority__content">
                    <span className="tm-priority__identity">
                      <strong translate="no">{table.number || "Bàn chưa mã"}</strong>
                      <span>{getFloorName(table.floorId)}</span>
                    </span>
                    <span className="tm-priority__detail">
                      <span>{label}{tone === "waiting" && table.status === "cleaning" ? " · Cần dọn" : ""}</span>
                      {arrival !== null && <span>Hẹn <QueueTime timestamp={arrival} /></span>}
                      {holdUntil !== null && <span>Giữ đến <QueueTime timestamp={holdUntil} /></span>}
                      {arrival !== null && table.reservationStatus === "pending_payment" && <span>Chờ cọc</span>}
                    </span>
                  </span>
                  <ChevronRight className="tm-priority__arrow" size={16} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
