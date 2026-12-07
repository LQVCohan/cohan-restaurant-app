# 08/12/2026 · Kho nhận trong Nhập kho nhanh

Bắt đầu từ `main@b8a814980`. [Hồ sơ công việc](../../tasks/12-08-warehouse-quick-receipt-destination/prd.md)

- Phiếu mở từ cảnh báo kho ghi tên và mã của kho đã chọn lúc mở phiếu. Phiếu mở từ danh sách nguyên liệu hoặc vật tư lấy kho đang dùng để gửi yêu cầu.
- Kho nhận xuất hiện trong chân hộp thoại, cạnh nút nhập. Công nghệ hỗ trợ nhận kho và phản hồi lưu phiếu qua mô tả của nút.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation, 31 Vitest và 16 P1 Chromium đều qua.
- Ở 320 × 640 px, ca Chromium hiện “Kho phụ tầng hai · T2” cạnh nút nhập sau khi phiếu chỉ lưu một phần. Cả ba yêu cầu được gửi tới kho phụ. Dòng đã lưu chỉ được gửi một lần.
- GraphQL được giả lập trong trình duyệt. Thiết bị thật và production chưa được xác minh.

[Chân hộp thoại](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.jsx#L894-L935) · [Ca Chromium ở kho phụ](../../../tests/e2e/p1/manager-inventory-count.spec.js#L740-L798)
