# 04/12/2026 · Phản hồi tên kho bị trùng

Bắt đầu từ `main@82f93a019`. [Hồ sơ công việc](../../tasks/12-04-warehouse-name-conflict/prd.md)

- Khi phát hiện tên kho trùng theo ràng buộc của nhà hàng, máy chủ trả mã `DUPLICATE_WAREHOUSE_NAME` ở cả thao tác tạo và sửa.
- Biểu mẫu nhận mã lỗi, đưa tiêu điểm về Tên kho và hiển thị hướng dẫn nhập tên khác. Người dùng giữ được mã kho và địa chỉ đã nhập. Các lỗi lưu khác tiếp tục hiện cạnh nút Lưu.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL và 741 operation tĩnh đều qua. Sáu bài kiểm thử resolver và 17 bài Vitest frontend qua. Cả hai thao tác tạo và sửa được kiểm tra với lỗi trùng khóa giả lập.
- Trên bản trước, bài kiểm thử ở 320 × 420 px xác nhận lỗi trùng chưa được liên kết với ô Tên kho.
- Chín bài P1 Chromium đều qua. Ở 320 × 420 px, ô Tên kho nhận tiêu điểm và thông báo lỗi nằm trong khung nhìn. Sau khi đổi tên, lần lưu tiếp theo gửi đúng mã kho và địa chỉ đã nhập.
- Kiểm thử trình duyệt dùng dữ liệu giả lập. Cơ sở dữ liệu thực, thiết bị thật và production chưa được xác minh.
