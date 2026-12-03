# 03/12/2026 · Xác nhận lưu đơn POS

Bắt đầu từ `main@a0b10b9de`. CI của phần sửa khối lượng qua cả frontend và backend. [Hồ sơ công việc](../../tasks/12-03-pos-save-confirmation/prd.md) · [CI main trước thay đổi](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47066959381)

- Hộp xác nhận hiện bàn hoặc kênh bán, món mới theo phần hoặc kg và tổng đơn. Bàn phím kích hoạt đúng nút đang chọn, Escape đóng khi chưa lưu, và khi đóng focus trở lại nút đã mở hộp.
- Lỗi lưu hiện cạnh nút thao tác và giữ đơn nháp. Trong lúc chờ phản hồi, hộp giữ nguyên và chặn lần gửi tiếp theo.
- Hook lưu kiểm tra mọi dòng món trước khi gửi. Phản hồi thiếu đơn từ máy chủ không được báo thành công. Nếu máy chủ đã tạo đơn nhưng tải lại bàn thất bại, kết quả tạo đơn vẫn được ghi nhận để tránh gửi lại.

## Kiểm chứng

- Build production, lint, kiểm tra dấu xung đột, schema và 741 operation GraphQL tĩnh, 44 test component theo phạm vi đều qua.
- Smoke Chromium cảm ứng qua tại 390 px và 320 px. Enter ở nút Quay lại đóng hộp mà không gửi đơn. Escape khi đang lưu giữ hộp. Lỗi mô phỏng hiện trong hộp, bản nháp vẫn đủ món, lần lưu hợp lệ gửi 700 g và hai phần tới bàn B01. Các phản hồi GraphQL dùng mock.
- 13 smoke Chromium còn lại qua trên cùng bản dựng, nâng tổng số lên 14.
