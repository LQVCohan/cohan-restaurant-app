# 07/12/2026 · Sửa đúng ô lỗi trong Nhập kho nhanh

Bắt đầu từ `main@d8cd9234b`. [Hồ sơ công việc](../../tasks/12-07-warehouse-receipt-field-feedback/prd.md)

- Trình kiểm tra của phiếu đưa tiêu điểm đến ô lỗi đầu tiên và tự mở thông tin lô khi cần. Lỗi hạn dùng và thời gian riêng được gắn với trường tương ứng để công nghệ hỗ trợ đọc được.
- Phiếu nhập nhiều dòng giữ các ô nguồn và thời gian riêng của dòng còn lại sau khi lưu một phần. Trình chọn ngày vẫn giới hạn ngày tối thiểu theo giờ Việt Nam.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation và 31 bài Vitest của kho đều qua.
- Chromium ở 320 × 640 px xác nhận phần thông tin lô tự mở, Hạn dùng nhận tiêu điểm và mô tả lỗi, phiếu chưa gửi khi ngày ở quá khứ và lưu được sau khi bỏ hạn dùng lỗi.
- Ca nhập một phần xác nhận dòng còn lại giữ nguồn và thời gian riêng. Cả 16 bài P1 Chromium đều qua. Trình duyệt dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.

[Kiểm tra trường nhập](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.jsx#L317-L410) · [Ca Chromium](../../../tests/e2e/p1/manager-inventory-count.spec.js#L740)
