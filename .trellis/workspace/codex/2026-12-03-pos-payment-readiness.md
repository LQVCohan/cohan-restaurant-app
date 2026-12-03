# 03/12/2026 · Trạng thái sẵn sàng thanh toán trên POS

Bắt đầu từ `main@0d14d7784`. CI của phần xác nhận lưu đơn qua cả frontend và backend. [Hồ sơ công việc](../../tasks/12-03-pos-payment-readiness/prd.md) · [CI main trước thay đổi](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47069944420)

- Nút Thanh toán dùng cùng điều kiện với thao tác mở hộp thanh toán. Dòng trạng thái giải thích khi cần lưu món mới, chờ phục vụ hoặc xác định lại nhà hàng. Trình đọc màn hình có thể đọc thông báo khi trạng thái đổi và liên hệ lý do với nút.
- Thanh toán dùng các kiểm tra hiện hành của POS và máy chủ. Nghiệp vụ mở yêu cầu thanh toán từ thông báo giữ nguyên.

## Kiểm chứng

- Build production, lint theo cấu hình repo, kiểm tra xung đột, schema và 741 operation GraphQL tĩnh, 12 test component POS đều qua.
- Smoke Chromium cảm ứng kiểm tra nút khóa kèm lý do khi có món nháp, khi món đang chế biến, và mở hộp thanh toán sau khi tải đơn có món đã phục vụ. Bài kiểm tra chỉ mở hộp với GraphQL giả lập.
- 13 smoke Chromium còn lại cũng qua trên cùng bản dựng production, tổng cộng 14 bài.
