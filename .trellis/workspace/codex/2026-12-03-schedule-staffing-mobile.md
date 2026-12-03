# 03/12/2026 · Ca thiếu người trên lịch tuần

Bắt đầu từ `main@7ed18d5de`. CI của màn hình thu tiền POS đã qua. Bố cục và hộp thêm người trong #1527 đã vào main qua #1528. [CI POS](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47075694321) · [PR #1528](https://github.com/LQVCohan/cohan-restaurant-app/pull/1528) · [Hồ sơ công việc](../../tasks/12-03-schedule-staffing-mobile/prd.md)

- Lịch tuần của khu vực ca cố định đưa danh sách ca cần bổ sung lên trước thanh thao tác. Mỗi ca hiển thị ngày, giờ, và các lý do cần bổ sung đã có từ dữ liệu lịch.
- Nút mở đúng ca và đưa tiêu điểm tới phần thêm người khi quản lý có quyền. Ứng viên đúng vị trí còn thiếu được đánh dấu ưu tiên. Chế độ chỉ xem có lối xem chi tiết.
- Lịch dùng phạm vi nhà hàng đã nạp trong phiên đăng nhập. Việc này tránh các truy vấn ghép những tập trường khác nhau vào cùng vùng cache rồi dựng lại giao diện quản lý liên tục. Đường lấy dữ liệu độc lập và danh sách nhà hàng của admin giữ hành vi hiện tại.
- Kiểm thử chỉ sử dụng dữ liệu giả lập. Điện thoại thật, dữ liệu nhà hàng thật và trạng thái triển khai production chưa được xác minh.

## Kiểm chứng

- Build production, lint theo cấu hình dự án, kiểm tra xung đột, schema và 741 operation GraphQL tĩnh đều qua.
- Vitest có 48 test qua và 11 test đánh dấu bỏ qua từ trước. Bộ smoke Chromium có 14 test qua.
- Kiểm tra lịch trên Chromium ở 320 và 390 px với dữ liệu giả lập. Kiểm tra thao tác mở đúng ca, gợi ý đúng vị trí, lưu phân công, cảnh báo biến mất sau khi tải lại và lối xem chi tiết khi thiếu quyền chỉnh sửa. Đối chiếu ảnh màn hình 390 px của lịch và hộp chọn người.
- Chốt ngày 04/12/2026 theo giờ Việt Nam. Tám bài P1 lịch qua. Hai bài công bố và mở lại lịch được chạy lại sau khi cập nhật bộ chọn cho nút xác nhận và thông báo thành công.
