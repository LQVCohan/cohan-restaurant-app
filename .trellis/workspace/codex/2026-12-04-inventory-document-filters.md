# 04/12/2026 · Tìm chứng từ kho cần đối chiếu

Bắt đầu từ `main@0c7c5e64e`. [Hồ sơ công việc](../../tasks/12-04-inventory-document-filters/prd.md)

- Mở bước đối chiếu sẽ thấy các chứng từ cần xử lý. Tìm theo số phiếu hoặc tên nguyên liệu, lọc theo trạng thái và xem 10 dòng mỗi trang.
- Bộ lọc và nhãn trạng thái dùng kết quả đã lưu. Giữ bản nháp khi đổi bộ lọc, cho phép xem lại chứng từ đã khớp sau khi lưu.
- Giữ phạm vi nhà hàng, kho và thời gian của kỳ. Hiển thị giới hạn khi truy vấn trả đủ 100 biến động. Trên điện thoại, các dòng đối chiếu cuộn theo trang.

## Kiểm chứng

- Build production, lint dự án, ESLint các tệp JavaScript thay đổi, kiểm tra xung đột, schema và 741 operation GraphQL tĩnh đã qua.
- Bảy test frontend, một test model và hai P1 Chromium đều qua. P1 kiểm tra lưu số kiểm đếm và đối chiếu chứng từ, gồm phân trang, tìm nguyên liệu/số phiếu, giữ bản nháp và thấy trạng thái đổi sau khi lưu.
- Chromium kiểm tra kích thước 320 và 390 px với GraphQL giả lập. Thiết bị thật, dữ liệu production và triển khai production chưa được xác minh.
