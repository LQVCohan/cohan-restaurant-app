# 05/12/2026 · Trạng thái dữ liệu khi đổi kho

Bắt đầu từ `main@3b2abcf7f`. [Hồ sơ công việc](../../tasks/12-05-warehouse-stock-loading/prd.md)

- Trang xác định kho hiệu lực từ danh sách đang hoạt động trước khi gửi truy vấn tồn và biến động kho. Khi đổi kho, danh sách cảnh báo thuộc kho mới.
- Trong lúc đang tải hoặc khi yêu cầu lỗi, ô Sắp hết và Hết hàng dùng dấu gạch thay cho số. Thanh trạng thái giải thích tình trạng dữ liệu. Khi có kết quả, trang tính tồn khả dụng và đối chiếu với ngưỡng cảnh báo.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest theo phạm vi kho đều qua.
- Cả 12 bài P1 Chromium qua. Ở 320 px, dữ liệu đến chậm hiện trạng thái đang tải và dấu gạch. Khi nhận được số tồn của kho mới, trang hiện số 0 ở chỉ số hết hàng. Yêu cầu kho thứ ba bị từ chối và hiện trạng thái lỗi.
- Các lần tải chậm và tải lỗi trong Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.
