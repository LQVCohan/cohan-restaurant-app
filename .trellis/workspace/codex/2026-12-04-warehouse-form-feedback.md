# 04/12/2026 · Phản hồi khi tạo và sửa kho

Bắt đầu từ `main@5faf7d679`. [Hồ sơ công việc](../../tasks/12-04-warehouse-form-feedback/prd.md)

- Khi thiếu tên kho, biểu mẫu đánh dấu ô bắt buộc, hiện lỗi ngay dưới ô và đưa tiêu điểm đến đó. Khi nhập tên hợp lệ, thông báo biến mất. Mã kho và địa chỉ đã nhập được giữ lại để gửi cùng tên.
- Sau khi hủy hoặc lưu thành công, tiêu điểm trở lại nút Thêm kho hoặc Sửa kho đã mở biểu mẫu nếu nút đó còn trong danh sách.

## Kiểm chứng

- Tái hiện trên bản trước ở 320 × 420 px. Bấm Hủy biểu mẫu tạo kho làm nút Thêm kho không nhận lại tiêu điểm.
- Build production, lint cấu hình dự án và các tệp JavaScript thay đổi, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest trong phạm vi kho đều qua.
- Bảy bài P1 Chromium đều qua. Ở 320 × 420 px, Hủy trả tiêu điểm về Thêm kho. Tên chỉ có dấu cách hiện lỗi tại ô tên và không gửi yêu cầu cập nhật. Sau khi điền lại tên, địa chỉ đã nhập được lưu, danh sách tải lại và tiêu điểm trở về Sửa kho.
- Kiểm thử trình duyệt dùng dữ liệu GraphQL giả lập. Thiết bị thật, trình đọc màn hình và production chưa được xác minh.
