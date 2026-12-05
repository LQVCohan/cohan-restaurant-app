# 05/12/2026 · Thử tải lại tồn kho

Bắt đầu từ `main@abf942e27`. [Hồ sơ công việc](../../tasks/12-05-warehouse-stock-retry/prd.md)

- Nút Thử lại xuất hiện cùng thông báo lỗi và dùng truy vấn Apollo đã có để tải lại phần dữ liệu bị lỗi theo phạm vi hiện hành.
- Khi yêu cầu đang chạy, tổng quan hiển thị trạng thái đang tải và dấu gạch ở các chỉ số tồn. Kết quả thành công phục hồi chỉ số và cảnh báo của kho đang chọn.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest theo phạm vi kho đều qua.
- Cả 12 bài P1 Chromium đều qua. Ở 320 px, nút Thử lại có chiều cao tối thiểu 44 px. Enter gửi lại truy vấn tổng quan cho đúng kho, hiện trạng thái đang tải và phục hồi cảnh báo sau khi nhận dữ liệu.
- Chromium dùng GraphQL giả lập. Thiết bị thật, trình đọc màn hình và production chưa được xác minh.
