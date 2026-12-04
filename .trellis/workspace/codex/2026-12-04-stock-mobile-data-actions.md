# 04/12/2026 · Thao tác tệp trong Quản lý kho

Bắt đầu từ `main@f2438a698`. [Hồ sơ công việc](../../tasks/12-04-stock-mobile-data-actions/prd.md)

- Trên màn hình rộng tối đa 520 px, “Mẫu nhập” và “Nhập file” đứng cạnh nhau và có nhãn chữ. Excel và CSV giữ chung một nhóm, Báo cáo nằm ở hàng cuối. Cả năm nút có vùng chạm cao ít nhất 44 px.
- Thanh thao tác tái sử dụng bộ xử lý của tab Nguyên liệu, Vật tư hoặc Công thức. Quyền nhập và khóa nút khi đang xử lý tiếp tục áp dụng.

## Kiểm chứng

- Build production, lint cấu hình dự án và các tệp JavaScript thay đổi, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 14 bài Vitest theo phạm vi kho đều qua.
- Bốn bài P1 Chromium đều qua. Ở 320 px, Chromium xác nhận nhãn hiện rõ, các nút nằm trong khung và chiếm đủ vùng chạm. Chạm “Mẫu nhập” tải đúng XLSX của Nguyên liệu. Tab chuyển tiêu điểm sang “Nhập file” và Enter mở bộ chọn Excel hoặc CSV.
- Kiểm tra trình duyệt dùng bản dựng local và GraphQL giả lập. Phiên này kiểm tra tới bước chọn tệp. Việc nhập nội dung tệp, thiết bị thật và production chưa được xác minh.
