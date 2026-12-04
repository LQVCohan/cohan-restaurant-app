# 04/12/2026 · Phản hồi khi ngừng sử dụng kho

Bắt đầu từ `main@6ebd2b799`. [Hồ sơ công việc](../../tasks/12-04-warehouse-retirement-feedback/prd.md)

- Nút Ngừng sử dụng và bước xác nhận mô tả kho sẽ rời danh sách hoạt động. Resolver đánh dấu kho ngừng hoạt động.
- Kho cuối cùng có hướng dẫn thêm kho khác ngay trong dòng. Khi máy chủ từ chối, thông báo nêu lý do theo mã lỗi và đưa dòng thông báo vào khung nhìn.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL và 741 operation tĩnh đều qua. Bảy bài backend và 17 bài frontend qua. Backend kiểm tra mã lỗi và việc chặn ghi khi kho còn tồn, còn hàng giữ chỗ hoặc là kho hoạt động cuối cùng.
- Mười bài P1 Chromium đều qua. Ở 320 × 420 px, nút Sửa và Ngừng sử dụng nằm trong dòng kho. Khi yêu cầu bị từ chối, thông báo hiển thị đúng dòng và cả hai kho vẫn hiện trong danh sách.
- Kiểm thử trình duyệt dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.
