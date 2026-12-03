# 03/12/2026 · Báo hết món và mở bán lại trong ca

Nhánh `feat/menu-stock-actions` bắt đầu từ `main@100dd68ae`. [Hồ sơ công việc](../../tasks/12-03-menu-stock-actions/prd.md)

## Thay đổi

- Quản lý thao tác ngay trên thẻ món ở dạng lưới và danh sách. Nút báo hết hoặc mở bán lại dùng quyền cập nhật, mutation và nhật ký kiểm toán hiện có. Nếu món đã báo hết và hệ thống còn ghi nhận thiếu nguyên liệu hoặc lỗi kiểm tra tồn, nút nhanh mở thông tin món để kiểm tra công thức và tồn kho.
- Menu khách mở bằng QR áp dụng cùng quy tắc hiển thị trước và sau khi thiết bị được xác nhận. Món hết vẫn hiện tên, giá và lý do khóa chọn. Khi gửi đợt gọi món thất bại ở luồng đã xác nhận, menu được tải lại và giỏ giữ nguyên để khách xem trước khi thử lại.
- CI frontend ghim Ubuntu 24.04 để cài Chromium với phiên bản Playwright đang khóa trong repo. Cấu hình này đã chạy thành công ở [CI #1536](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46840854734).

## Xác minh

- `npm run lint`, kiểm tra dấu xung đột, kiểm tra GraphQL schema và 741 operation tĩnh, bản dựng production, 11 smoke Chromium, 15 component test theo vùng thay đổi và 3 test backend gọi món QR demo đều qua.
- ESLint chạy trực tiếp trên hai tệp QR báo 6 lỗi biến chưa dùng và 4 cảnh báo phụ thuộc hook. Đối chiếu cùng lệnh trên hai tệp từ `main@100dd68ae` cho cùng kết quả.
- Chromium ở 390 × 844 px với GraphQL giả lập xác nhận báo hết, mở bán lại và lối mở thông tin món khi thiếu nguyên liệu. Đã kiểm tra trạng thái món trong hai luồng QR, trước và sau khi xác nhận thiết bị. Nút nhanh cao 44 px ở cả dạng lưới và danh sách, chữ nằm trong nút.
- Phạm vi xác minh giao diện là bản dựng local với dữ liệu giả lập. Nghiệm thu trên thiết bị thật và triển khai được theo dõi riêng.
