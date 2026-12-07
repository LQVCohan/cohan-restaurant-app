# 07/12/2026 · Ghép số tồn với nguyên liệu trong tổng quan kho

Bắt đầu từ `main@2319188a3`. [Hồ sơ công việc](../../tasks/12-07-warehouse-stock-coverage/prd.md)

- Tổng quan lấy tồn của kho đang chọn theo đúng mã nguyên liệu hiển thị. Máy chủ lọc mã trước khi áp dụng giới hạn 200 dòng, nên bản ghi tồn cũ vẫn được tính khi có nhiều mặt hàng khác cập nhật gần đây.
- Tab Kiểm kê tải danh sách tồn riêng khi mở để vẫn hiển thị các dòng nằm ngoài phạm vi tổng quan. Sau thao tác ghi kho, ứng dụng tải lại các truy vấn đang dùng.
- Tổng quan hiện tính trên tối đa 200 nguyên liệu. Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.

## Kiểm chứng

- Build production, lint dự án và ESLint trên các tệp sửa, schema GraphQL và 741 operation tĩnh đã qua.
- Ở 320 × 640 px, gạo còn 8 đơn vị khả dụng dù bản ghi đứng sau 200 dòng khác. Chỉ dầu ăn xuất hiện trong danh sách cần bổ sung. Mở tab Kiểm kê gửi truy vấn tồn riêng cho kho đang chọn.
- 29 bài Vitest trong module kho và 13 bài P1 Chromium đều qua.
