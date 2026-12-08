# 08/12/2026 · Hiện lại các dòng sau khi lưu một phần phiếu nhập

Bắt đầu từ `main@2038450b0`. [Hồ sơ công việc](../../tasks/12-08-warehouse-receipt-reveal-unfinished/prd.md)

- Sau khi máy chủ xác nhận một phần phiếu, giao diện bỏ các dòng đã lưu và xóa bộ lọc tên. Các dòng còn lại giữ dữ liệu và trạng thái đã chọn.
- Ca kiểm thử dùng phiếu năm dòng tại kho phụ. Dầu ăn đang hiện được lưu thành công trong khi Gạo tám đang bị lọc gặp lỗi. Khi thử lại, giao diện gửi dòng Gạo tám cùng dữ liệu đã điền tới đúng kho phụ.

## Kiểm thử

- Build production, lint, kiểm tra dấu xung đột, schema, 741 GraphQL operation tĩnh và 32 Vitest phần kho và 17 ca Chromium P1 đã qua. Đã kiểm tra ảnh chụp và thao tác ở 320 × 640 px.
- Kiểm thử trình duyệt dùng GraphQL mô phỏng. Production và điện thoại thật chưa được kiểm tra trong phiên này.
