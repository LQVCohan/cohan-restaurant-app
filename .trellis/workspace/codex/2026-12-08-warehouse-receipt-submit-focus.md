# 08/12/2026 · Giữ tiêu điểm ở nút nhập khi chờ phản hồi

Bắt đầu từ `main@a8924936a`. [Hồ sơ công việc](../../tasks/12-08-warehouse-receipt-submit-focus/prd.md)

- Nút nhập giữ tiêu điểm khi đổi nhãn thành Đang nhập. Trạng thái vô hiệu hóa vẫn được thông báo qua aria-disabled và hiển thị bằng kiểu nút đang chờ.
- Điều kiện chặn trong submit ngăn gửi thêm khi đang chờ. Khi có kết quả một phần, nút có thể kích hoạt lại ngay bằng Enter để nhập các dòng chưa lưu.

## Kiểm thử

- Build production, lint, kiểm tra dấu xung đột, schema, 741 GraphQL operation tĩnh và 32 Vitest phần kho và 17 ca Chromium P1 đã qua. Đã xem ảnh và kiểm tra thao tác bàn phím tại 320 × 640 px.
- Ca trình duyệt dùng phản hồi GraphQL mô phỏng. Production, điện thoại thật và trình đọc màn hình chưa được kiểm tra trong phiên này.
