# 07/12/2026 · Tiêu đề hộp Nhập kho nhanh trên điện thoại

Bắt đầu từ `main@a9763ebd6`. [Hồ sơ công việc](../../tasks/12-07-warehouse-quick-stock-header/prd.md)

- Kiểm tra ở 320 px cho thấy quy tắc nút rộng 100% của trang theo dõi đơn làm nút Đóng rộng 254 px trong hộp Nhập kho nhanh. Tiêu đề vì thế xuống ba dòng.
- Giới hạn quy tắc chiều rộng và màu viền tiêu điểm của nút trong trang theo dõi đơn. Nút Đóng của hộp Nhập kho nhanh dùng vùng chạm 44 × 44 px trên điện thoại.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 42 bài Vitest của module kho và trang theo dõi đơn đều qua.
- Chromium ở 320 × 640 px xác nhận tiêu đề vừa một dòng, nút Đóng nằm trọn trên màn hình và vùng chạm là 44 × 44 px. Tình huống lưu một phần vẫn thử lại đúng dòng còn lại.
- Chromium ở 320 và 390 px xác nhận các nút Làm mới, Gọi nhân viên hỗ trợ và Yêu cầu thanh toán vẫn chiếm toàn chiều rộng nội dung trên trang theo dõi đơn. Các ca trình duyệt dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.

- Một ca kiểm kê ghi nhận 43,999996 px ở nút được định kích thước 44 px. Phép kiểm tra nay làm tròn đến 0,01 px để xử lý sai số hiển thị. Ca chạy lại đã qua. Tổng cộng 16 ca kho và một ca POS đã qua.

[CSS trang theo dõi đơn](../../../src/components/Customer/OrderTracking/publicOrderTracking.product.css#L301) · [Bố cục đầu phiếu nhập](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.scss#L558-L568) · [Ca kiểm thử Chromium](../../../tests/e2e/p1/manager-inventory-count.spec.js#L739-L790)
