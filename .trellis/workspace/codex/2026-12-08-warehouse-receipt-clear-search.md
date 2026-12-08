# 08/12/2026 · Xóa tìm kiếm trong phiếu Nhập kho nhanh

Bắt đầu từ `main@f66bc6f8e`. [Hồ sơ công việc](../../tasks/12-08-warehouse-receipt-clear-search/prd.md)

- Nút Xóa tìm kiếm hiện cạnh ô tìm khi có nội dung. Nút hiện lại danh sách đầy đủ và đưa tiêu điểm về ô tìm, đồng thời giữ bản nháp và lựa chọn.
- Dùng kiểu nút 44 px sẵn có, với nhãn hiển thị và hỗ trợ chạm, Tab và Enter. Nút Xem cả phiếu ở chân phiếu tiếp tục đưa tiêu điểm tới dòng đã chọn đầu tiên ngoài kết quả.

## Kiểm thử

- Build production, lint, kiểm tra dấu xung đột, schema, 741 GraphQL operation tĩnh và 32 Vitest phần kho và 17 ca Chromium P1 đã qua.
- Ca Chromium tại 320 × 640 px xác nhận nút nằm trọn trong khung nhìn. Chạm khi không có kết quả hiện lại bốn dòng. Bấm Tab và Enter khi đang lọc giữ số lượng, giá và tiêu điểm ở ô tìm. Ảnh chụp và ca kiểm thử sử dụng GraphQL mô phỏng.
- Production, điện thoại thật và trình đọc màn hình chưa được kiểm tra trong phiên này.
