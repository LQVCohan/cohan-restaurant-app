# 04/12/2026 · Xác nhận ngừng sử dụng kho

Bắt đầu từ `main@028de2369`. [Hồ sơ công việc](../../tasks/12-04-warehouse-retirement-confirmation/prd.md)

- Hộp xác nhận nêu tên kho, mã nếu có và việc kho sẽ rời danh sách đang hoạt động.
- Tiêu điểm bắt đầu ở Hủy. Hủy hoặc Escape đóng hộp xác nhận và trả tiêu điểm về dòng kho. Khi gửi yêu cầu, hộp hiển thị trạng thái xử lý và tạm khóa hai nút.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest theo phạm vi kho đều qua.
- Mười bài P1 Chromium đều qua. Ở 320 × 420 px, hộp hiện tên và mã kho, Hủy nhận tiêu điểm đầu tiên. Hủy và Escape đóng đúng hộp, trả tiêu điểm về dòng kho và không gửi yêu cầu. Xác nhận gửi đúng một yêu cầu, sau đó lỗi còn tồn hiện ngay tại dòng kho.
- Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.
