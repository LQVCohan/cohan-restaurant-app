# 04/12/2026 · Kết quả sau khi ngừng sử dụng kho

Bắt đầu từ `main@9ddf1017f`. Đối chiếu kết quả và chốt tích hợp ngày 05/12/2026 (UTC+7). [Hồ sơ công việc](../../tasks/12-04-warehouse-retirement-result/prd.md)

- Kết quả nêu tên kho vừa ngừng sử dụng và tên kho đang chọn. Bàn phím chuyển tiêu điểm đến thông báo sau khi kho đang chọn được xác định.
- Danh sách hoạt động tải lại từ máy chủ. Trang Quản lý kho đối chiếu kho đang chọn với danh sách đó và chọn kho hoạt động đầu tiên nếu kho cũ đã rời danh sách.

## Kiểm chứng

- Bản trước chỉ hiện thông báo thành công chung trong lượt đối chiếu Chromium.
- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest theo phạm vi kho đều qua.
- Cả 11 bài P1 Chromium đều qua. Ở 320 × 420 px, ngừng kho khác giữ kho đã chọn, ngừng kho đang chọn chuyển sang kho hoạt động còn lại. Thông báo nhận tiêu điểm sau cả hai thao tác.
- Chromium dùng GraphQL giả lập. Thiết bị thật, trình đọc màn hình và production chưa được xác minh.
