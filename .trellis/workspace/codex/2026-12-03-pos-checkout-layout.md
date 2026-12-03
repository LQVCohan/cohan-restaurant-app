# 03/12/2026 · Tinh gọn màn hình thu tiền POS

Bắt đầu từ `main@6cd74b2d3`, với CI frontend và backend đã qua. [Hồ sơ công việc](../../tasks/12-03-pos-checkout-layout/prd.md) · [CI trước cập nhật](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47072118521)

- Số tiền cần thu, phương thức, tiền khách đưa và tiền thối xuất hiện trước. Hóa đơn và đơn vị tiền tệ mở khi cần đối chiếu. Hộp thoại giữ nút xác nhận ở chân và trả tiêu điểm về nút mở khi đóng.
- Bộ chọn đợt gọi món nằm trong hộp thu tiền. Thanh toán online theo từng đợt gửi đúng đơn đã chọn. Hộp khóa thay đổi phương thức, phạm vi và giảm giá khi tạo giao dịch hoặc đang chờ xác nhận. Lỗi thu tiền hiện cạnh nút xác nhận.
- Hộp quyết toán cọc đặt bàn tiếp tục dùng luồng riêng theo nghiệp vụ cọc hiện hành.

## Kiểm chứng

- Build production, ESLint theo cấu hình dự án và trên các file JavaScript thay đổi, kiểm tra xung đột, schema và 741 GraphQL operation tĩnh đều qua.
- 17 test frontend về thanh toán, chia đợt, cọc, giá món và tương tác bàn. 10 test backend về điều kiện thanh toán và khóa yêu cầu trùng.
- 14 smoke Chromium đều qua trên bản dựng production. Luồng POS kiểm tra 320, 375, 390, 430, 768, 1024 và 1440 px. Kiểm tra thứ tự Tab, chuyển tiền tệ có thể truy cập, đóng/mở chi tiết, tiền thối, khóa bộ chọn, tạo lại mã sau lỗi và các trạng thái chuyển khoản. So sánh ảnh trước và sau ở 390 và 1440 px.
- Chromium sử dụng GraphQL giả lập. Giao dịch thật, thiết bị thật và trạng thái triển khai production chưa được xác minh.
