# 04/12/2026 · Thiết lập tiền tệ trong Quản lý kho

Bắt đầu từ `main@70fa9c7dc`. [Hồ sơ công việc](../../tasks/12-04-stock-currency-disclosure/prd.md)

- Mục “Tiền tệ và tỷ giá” mặc định thu gọn và hiển thị loại tiền đang dùng. Bộ chọn nhà hàng, kho và nút quản lý kho nằm trực tiếp trong phần bộ lọc.
- Khi mở mục, quản lý có thể đổi VND hoặc USD, nhập tỷ giá và lưu qua luồng thiết lập nhà hàng hiện có. Tỷ giá là một trường riêng dưới bộ chọn tiền tệ.

## Kiểm chứng

- Build production, lint cấu hình dự án và các tệp JavaScript thay đổi, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest về kho và tiền tệ đều qua.
- Cả năm bài P1 Chromium đều qua. Ở 320 px, Chromium xác nhận vùng chạm tối thiểu 44 px, mở mục bằng Enter, đổi VND sang USD và lưu tỷ giá 27.500 cho đúng nhà hàng. Khi mục đóng lại, USD vẫn hiện và bộ chọn kho giữ giá trị ban đầu.
- Bản dựng local dùng GraphQL giả lập. Thiết bị thật, việc ghi tỷ giá thật và trạng thái production chưa được xác minh.
