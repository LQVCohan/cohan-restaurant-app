# 04/12/2026 · Cuộn biểu mẫu trong hộp quản lý kho

Bắt đầu từ `main@9268e9797`. [Hồ sơ công việc](../../tasks/12-04-warehouse-dialog-mobile-scroll/prd.md)

- Tổng số kho, phản hồi, biểu mẫu và danh sách nằm trong một vùng cuộn. Tiêu đề và nút Đóng nằm phía trên vùng cuộn. Chiều cao hộp theo khung nhìn động trên trình duyệt có hỗ trợ.
- Việc sửa kho tiếp tục dùng thao tác cập nhật và tải lại danh sách của nhà hàng đang chọn.

## Kiểm chứng

- Tái hiện trên bản trước ở 320 × 420 px. Khi đưa nút Lưu thay đổi vào khung nhìn, nút Đóng bị cuộn khuất hoàn toàn.
- Build production, lint cấu hình dự án và các tệp JavaScript thay đổi, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest trong phạm vi kho đều qua.
- Sáu bài P1 Chromium đều qua. Ở 320 × 420 px, nút Đóng giữ nguyên vị trí khi cuộn đến Lưu. Thay đổi địa chỉ gửi đúng mã kho và danh sách hiển thị địa chỉ mới sau khi tải lại.
- Kiểm thử trình duyệt dùng GraphQL giả lập. Thiết bị thật, bàn phím ảo và production chưa được xác minh.
