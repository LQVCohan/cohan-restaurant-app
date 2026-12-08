# 08/12/2026 · Chọn hoặc bỏ chọn cả phiếu nhập

Bắt đầu từ `main@733ab0e61`. [Hồ sơ công việc](../../tasks/12-08-warehouse-quick-receipt-bulk-toggle/prd.md)

- Phiếu nhiều dòng hiển thị Bỏ chọn tất cả khi cả nhóm được chọn. Khi có dòng chưa chọn, nút chuyển thành Chọn tất cả.
- Nút chỉ đổi trạng thái chọn của từng dòng. Dữ liệu phiếu và các giá trị đã điền được giữ để người dùng có thể chọn lại và tiếp tục.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation và 32 bài Vitest của kho đều qua.
- Vitest xác nhận giá và số lượng vẫn còn sau khi bỏ chọn cả nhóm và chọn lại một dòng. Payload chỉ gồm dòng được chọn.
- Chromium ở 320 × 640 px xác nhận nút vừa khung, có vùng chạm cao tối thiểu 44 px, thao tác được cả hai chiều và luồng lưu một phần vẫn thử lại đúng dòng. Cả 16 bài P1 Chromium đều qua. GraphQL trong trình duyệt dùng dữ liệu giả lập. Thiết bị thật và production chưa được xác minh.

[Thao tác chọn cả nhóm](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.jsx#L242-L246) · [Ca Chromium ở 320 px](../../../tests/e2e/p1/manager-inventory-count.spec.js#L740-L810)
