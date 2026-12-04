# 04/12/2026 · Tổng quan kho trên điện thoại

Bắt đầu từ `main@32b4f623d`. [Hồ sơ công việc](../../tasks/12-04-stock-overview-mobile/prd.md)

- Bốn thẻ hiển thị hai cột trên điện thoại. Nhãn và chú thích chiếm trọn chiều ngang thẻ. Số lượng nằm cạnh biểu tượng.
- Tiêu đề và mô tả đầu trang co theo chiều rộng thực tế. Cảnh báo bổ sung nguyên liệu ở ngay dưới nhóm chỉ số và cập nhật từ tồn kho sau khi nhập.
- Số liệu tiếp tục dựa trên lượng tồn khả dụng của kho đã chọn. Chỉ số “Sắp hết” đếm cả nguyên liệu đã hết hàng vì chúng nằm trong ngưỡng cảnh báo.

## Kiểm chứng

- Build production, lint cấu hình dự án và các tệp JavaScript thay đổi, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 14 bài Vitest theo phạm vi kho đều qua.
- Ba bài P1 Chromium đều qua. Chromium kiểm tra chỉ số, chiều rộng và luồng nhập đúng một nguyên liệu ở 320 px. Bốn thẻ đo khoảng 142 × 126 px trên dữ liệu thử. Ở 390 px, Chromium xác nhận hai hàng và số hết hàng giảm xuống 0 sau khi nhập. Ở 1440 px, bốn thẻ nằm cùng một hàng.
- Kiểm tra trình duyệt dùng bản dựng local và GraphQL giả lập. Bộ kiểm thử đầy đủ, thiết bị thật và production chưa được xác minh trong phiên này.
