# 04/12/2026 · Lỗi khi lưu biểu mẫu kho

Bắt đầu từ `main@2db4491ce`. [Hồ sơ công việc](../../tasks/12-04-warehouse-save-error/prd.md)

- Lỗi tạo hoặc cập nhật kho nằm ngay trên nút gửi biểu mẫu và được liên kết với nút. Khi yêu cầu kết thúc với lỗi, tiêu điểm quay về nút. Người dùng có thể sửa hoặc gửi lại dữ liệu đã nhập.
- Bắt đầu lần gửi mới hoặc rời biểu mẫu sẽ xóa lỗi cũ. Thành công và lỗi xóa kho được thông báo ở cấp hộp quản lý.

## Kiểm chứng

- Tái hiện trên bản trước ở 320 × 420 px. Khi yêu cầu cập nhật bị từ chối, thông báo lỗi nằm hoàn toàn ngoài khung nhìn.
- Build production, lint cấu hình dự án và các tệp JavaScript thay đổi, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest trong phạm vi kho đều qua.
- Tám bài P1 Chromium đều qua. Ở 320 × 420 px, thông báo lỗi và nút Lưu cùng nằm trong khung nhìn sau lần gửi bị từ chối. Phím Enter gửi lại cùng dữ liệu, danh sách hiển thị địa chỉ mới và tiêu điểm trở về nút Sửa kho.
- Kiểm thử trình duyệt dùng dữ liệu GraphQL giả lập. Thiết bị thật, trình đọc màn hình và production chưa được xác minh.
