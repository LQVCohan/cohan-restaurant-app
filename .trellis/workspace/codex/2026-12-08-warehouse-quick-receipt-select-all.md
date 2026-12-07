# 08/12/2026 · Chọn sẵn các dòng khi nhập cả nhóm

Bắt đầu từ `main@020387cb6`. [Hồ sơ công việc](../../tasks/12-08-warehouse-quick-receipt-select-all/prd.md)

- Cảnh báo kho truyền lựa chọn ban đầu vào phiếu. Khi bấm Nhập tất cả, các dòng được chọn ngay lúc mở. Có thể bỏ chọn từng mặt hàng trước khi gửi.
- Phiếu vẫn yêu cầu số lượng và giá lô cho các dòng đã chọn. Lần thử lại sau khi lưu một phần vẫn dùng bản nháp của các dòng còn lại.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation và 32 bài Vitest của module kho đều qua.
- Vitest xác nhận phiếu nhiều mặt hàng dùng mặc định cũ khi không yêu cầu chọn sẵn. Khi chọn sẵn rồi bỏ một dòng, payload chỉ chứa mặt hàng còn được chọn.
- Chromium ở 320 × 640 px xác nhận hai dòng được chọn khi mở từ Nhập tất cả. Sau khi chỉ lưu được một dòng, lần thử lại vẫn giữ đúng kho và dữ liệu dòng chưa lưu. Cả 16 bài P1 Chromium đều qua. Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.

[Khởi tạo phiếu](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.jsx#L103-L142) · [Kiểm tra chọn dòng](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.test.jsx#L39-L81) · [Ca Chromium ở 320 px](../../../tests/e2e/p1/manager-inventory-count.spec.js#L740-L803)
