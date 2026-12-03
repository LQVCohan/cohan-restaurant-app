# 03/12/2026 · Sửa khối lượng món trong đơn POS

- Trước đây các điều khiển trên dòng món nháp áp dụng tối thiểu 1 và bước 1 cho cả món cân ký. Khối lượng dưới 1 kg bị tăng lên ngay khi nhân viên chỉnh từ đơn nháp.
- Dòng món theo kg đổi từng 0,1 kg, hỗ trợ dấu phẩy và dấu chấm. Lấy giá trị khi rời ô hoặc nhấn Enter. Dữ liệu sai hoặc thao tác Escape giữ lại giá trị trước đó. Dòng bán theo phần dùng số nguyên.
- RightPanel gọi callback cập nhật đơn nháp sẵn có. Quy đổi gram và kiểm tra tồn kho khi lưu đi qua luồng lưu hiện hành. [Hồ sơ công việc](../../tasks/12-03-pos-draft-weight-edit/prd.md)

## Kiểm chứng

- Bản dựng production, lint theo cấu hình repo, kiểm tra dấu xung đột, 741 GraphQL operation tĩnh và 12 test component POS đều qua.
- Smoke Chromium cảm ứng trên bản dựng với dữ liệu giả lập. Từ 0,6 kg giảm còn 0,5 kg, tăng lại 0,6 kg, nhập 0,7 kg và giữ 0,7 kg khi nhập 0 hoặc nhấn Escape. Món theo phần tăng từ một lên hai. Luồng chuyển khu vực và mở yêu cầu thanh toán cũng qua.
