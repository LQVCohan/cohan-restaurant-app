import React, { useMemo } from "react";
import { CalendarClock } from "lucide-react";
import { getTableStatusConfig, TABLE_STATUS_OPTIONS } from "@/utils/tableManagementOptions";
import "./TableStatusMap.scss";

const TILE_WIDTH = 132;
const TILE_HEIGHT = 112;
const MAP_PADDING = 16;
const MAP_SCALE = 2.4;
const FIXTURE_TYPES = new Set(["wall", "half-wall", "window", "door", "door-double", "stairs", "bar", "cashier", "kitchen", "wc"]);
const STATUS_LABELS = { occupied: "Đang phục vụ", cleaning: "Cần dọn" };
const reservationDate = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const isCoordinate = (value) => Number.isFinite(value) && value >= 0;
const statusLabel = (status) => STATUS_LABELS[status] || getTableStatusConfig(status).text;

const buildFloorMap = (tables, layout) => {
  const points = tables.flatMap((table) => {
    const { x, y } = table.position || {};
    return isCoordinate(x) && isCoordinate(y)
      ? [{ id: table.id, x: x * MAP_SCALE, y: y * MAP_SCALE }]
      : [];
  });
  const fixtures = (Array.isArray(layout) ? layout : [])
    .filter((item) => FIXTURE_TYPES.has(item?.type) &&
      [item.x, item.y, item.w, item.h].every(isCoordinate) && item.w > 0 && item.h > 0)
    .map((item) => ({
      ...item,
      x: item.x * MAP_SCALE,
      y: item.y * MAP_SCALE,
      w: item.w * MAP_SCALE,
      h: item.h * MAP_SCALE,
    }));

  // Labels must stay readable at actual size. Overlapping points are listed below the map.
  const located = points.filter((point) => !points.some((other) =>
    other !== point && Math.abs(point.x - other.x) < TILE_WIDTH + 4 &&
    Math.abs(point.y - other.y) < TILE_HEIGHT + 4
  ));
  const byId = new Map(located.map((point) => [point.id, point]));
  if (!located.length) return { byId };
  const left = Math.min(...located.map(({ x }) => x), ...fixtures.map(({ x }) => x));
  const top = Math.min(...located.map(({ y }) => y), ...fixtures.map(({ y }) => y));
  const right = Math.max(...located.map(({ x }) => x + TILE_WIDTH), ...fixtures.map(({ x, w }) => x + w));
  const bottom = Math.max(...located.map(({ y }) => y + TILE_HEIGHT), ...fixtures.map(({ y, h }) => y + h));

  return { byId, fixtures, left, top, width: right - left + MAP_PADDING * 2, height: bottom - top + MAP_PADDING * 2 };
};

function TableMapButton({ table, point, onOpenTable }) {
  const date = table.nextReservationAt ? new Date(table.nextReservationAt) : null;
  const dateTime = date && !Number.isNaN(date.getTime()) ? date.toISOString() : "";
  const reservationLabel = table.reservationPhase === "waiting"
    ? "Chờ khách đặt"
    : table.reservationPhase === "expired" ? "Quá giờ hẹn" : "Có lịch đặt";

  return (
    <button
      type="button"
      className="tm-map-table"
      data-status={table.status}
      style={point}
      onClick={() => onOpenTable(table)}
    >
      <strong>{table.number || "Bàn chưa mã"}</strong>
      <span className="tm-map-table__status">{statusLabel(table.status)}</span>
      {dateTime && (
        <span className="tm-map-table__booking">
          <CalendarClock size={14} aria-hidden="true" />
          <span>
            {reservationLabel}
            <time dateTime={dateTime}>{reservationDate.format(date)}</time>
          </span>
        </span>
      )}
    </button>
  );
}

export default function TableStatusMap({ floor, floorTables, visibleTables, onOpenTable }) {
  const geometry = useMemo(() => buildFloorMap(floorTables, floor?.layout), [floorTables, floor]);

  if (!floor) return <p className="tm-status-map__hint">Chọn một tầng để xem sơ đồ vận hành.</p>;

  const placed = visibleTables.filter(({ id }) => geometry.byId.has(id));
  const unplaced = visibleTables.filter(({ id }) => !geometry.byId.has(id));

  return (
    <section className="tm-status-map" aria-label={`Sơ đồ vận hành ${floor.name}`}>
      <ul className="tm-status-map__legend" aria-label="Chú giải trạng thái bàn">
        {TABLE_STATUS_OPTIONS.map(({ value }) => (
          <li key={value} data-status={value}>{statusLabel(value)}</li>
        ))}
        <li className="tm-status-map__legend-booking"><CalendarClock size={14} aria-hidden="true" /> Lịch đặt kế tiếp</li>
      </ul>
      {placed.length > 0 && (
        <>
          <p id="tm-status-map-scroll-hint" className="tm-status-map__hint">Cuộn để xem toàn tầng. Chọn bàn để mở chi tiết.</p>
          <div
            className="tm-status-map__viewport"
            role="region"
            aria-label={`Vị trí bàn ${floor.name}`}
            aria-describedby="tm-status-map-scroll-hint"
            tabIndex={0}
          >
            <div className="tm-status-map__canvas" style={{ width: geometry.width, height: geometry.height }}>
              {geometry.fixtures.map(({ id, type, x, y, w, h, rotation }, index) => (
                <span
                  key={id || index}
                  aria-hidden="true"
                  className="tm-status-map__fixture"
                  data-fixture={type}
                  style={{
                    left: x - geometry.left + MAP_PADDING,
                    top: y - geometry.top + MAP_PADDING,
                    width: w,
                    height: h,
                    transform: Number.isFinite(rotation) ? `rotate(${rotation}deg)` : undefined,
                  }}
                />
              ))}
              {placed.map((table) => {
                const { x, y } = geometry.byId.get(table.id);
                return (
                  <TableMapButton
                    key={table.id}
                    table={table}
                    point={{ position: "absolute", left: x - geometry.left + MAP_PADDING, top: y - geometry.top + MAP_PADDING, width: TILE_WIDTH, height: TILE_HEIGHT }}
                    onOpenTable={onOpenTable}
                  />
                );
              })}
            </div>
          </div>
        </>
      )}
      {unplaced.length > 0 && (
        <section className="tm-status-map__unplaced" aria-label="Bàn không hiện trên sơ đồ">
          <h3>Bàn không hiện trên sơ đồ</h3>
          <p className="tm-status-map__hint">Các bàn này chưa có tọa độ hoặc vị trí quá sát nhau để hiện rõ nhãn.</p>
          <div className="tm-status-map__unplaced-grid">
            {unplaced.map((table) => <TableMapButton key={table.id} table={table} onOpenTable={onOpenTable} />)}
          </div>
        </section>
      )}
    </section>
  );
}
