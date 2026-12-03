# 04/12/2026 · Tìm nguyên liệu cần xử lý khi kiểm kê

Bắt đầu từ `main@ff7a521f9`. [Hồ sơ công việc](../../tasks/12-04-inventory-count-filters/prd.md)

- Tìm dòng kiểm đếm theo tên, SKU hoặc mã nguyên liệu và lọc theo trạng thái đã lưu. Tìm kiếm và bộ lọc chạy trước phân trang. Số lượng 0 là kết quả kiểm đếm hợp lệ.
- Bản nháp gắn với từng kỳ và từng nguyên liệu, vẫn có thể quay lại khi đổi bộ lọc. Đã lưu đủ mọi dòng mới có thể chốt kỳ.
- Bảng kiểm kê chỉ áp dụng chiều rộng tối thiểu 980 px ở bố cục desktop. Trên điện thoại, các trường và nút lưu nằm trong khung dòng.
- Tóm tắt dùng số dòng chênh lệch vì nguyên liệu có thể dùng các đơn vị khác nhau.

## Kiểm chứng

- Build production và lint theo cấu hình dự án đều qua. ESLint trên hai file JavaScript thay đổi, kiểm tra xung đột, schema và 741 operation GraphQL tĩnh đã qua.
- Bảy test frontend về kiểm kê, phân trang và nhập kho nhanh đã qua. Một test model InventoryCount đã qua.
- Playwright Chromium với GraphQL giả lập kiểm tra 320 và 390 px, lọc đúng dòng lệch, tìm SKU, lưu số 0 và mở khóa nút chốt khi đã đủ số. Kiểm tra ảnh ở 390 px. Thiết bị thật và dữ liệu production chưa được xác minh.
