# 04/12/2026 · Điều hướng bàn phím trong hộp quản lý kho

Bắt đầu từ `main@ebb0d2be0`. [Hồ sơ công việc](../../tasks/12-04-warehouse-dialog-keyboard/prd.md)

- Hộp quản lý kho dùng hộp thoại gốc của trình duyệt theo mẫu đã dùng trong POS. Khi mở, tiêu điểm vào nút Đóng và trang phía sau tạm ngừng nhận tiêu điểm.
- Có thể đóng bằng Escape, nút Đóng hoặc chạm vùng nền. Trong lúc lưu hoặc xóa, các thao tác đóng bị khóa. Khi đóng, tiêu điểm trở lại đúng nút Quản lý. Biểu mẫu và danh sách cuộn chung bên dưới tiêu đề.

## Kiểm chứng

- Tái hiện trên bản trước. Mở hộp bằng Enter, nút Đóng chưa nhận tiêu điểm.
- Build production, lint cấu hình dự án và các tệp JavaScript thay đổi, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest trong phạm vi kho đều qua.
- Bảy bài P1 Chromium đều qua. Ở 390 px, Enter chuyển tiêu điểm vào nút Đóng, Tab và Shift+Tab chuyển giữa các nút trong hộp, và nút nền không thể nhận tiêu điểm. Escape và chạm nền đóng hộp rồi trả tiêu điểm về nút mở. Ở 320 × 420 px, cuộn để sửa kho và đóng bằng nút Đóng đều hoạt động.
- Phiên này dùng Chromium và dữ liệu GraphQL giả lập. Thiết bị thật, trình đọc màn hình và production chưa được xác minh.
