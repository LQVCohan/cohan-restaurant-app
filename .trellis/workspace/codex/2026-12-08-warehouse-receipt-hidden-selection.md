# 08/12/2026 · Dòng đã chọn ngoài kết quả tìm kiếm

Bắt đầu từ `main@21ab769e5`. [Hồ sơ công việc](../../tasks/12-08-warehouse-receipt-hidden-selection/prd.md)

- Khi bộ lọc ẩn các dòng đã chọn, chân phiếu hiện số dòng đó. Nút nhập đọc kèm số dòng này qua mô tả trợ năng.
- Xem cả phiếu xóa bộ lọc và chuyển tiêu điểm đến ô chọn của dòng đã chọn đầu tiên nằm ngoài kết quả. Thao tác giữ dữ liệu và lựa chọn của mọi dòng.

## Kiểm thử

- Build production, lint, schema, 741 GraphQL operation, 32 Vitest phần kho và 17 ca Chromium P1 đã qua.
- Kiểm tra ảnh chụp và thao tác ở 320 × 640 px với GraphQL mô phỏng. Ca kiểm thử xác nhận thông báo nằm trọn trong khung nhìn, nút nhập đọc kèm số dòng, ô chọn Muối nhận tiêu điểm và vẫn được chọn. Môi trường production và điện thoại thật chưa được kiểm tra trong phiên này.
