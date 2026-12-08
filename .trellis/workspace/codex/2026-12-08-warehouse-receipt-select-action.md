# 08/12/2026 · Đưa người dùng tới ô chọn trên phiếu nhập

Bắt đầu từ `main@6fdadf790`. [Hồ sơ công việc](../../tasks/12-08-warehouse-receipt-select-action/prd.md)

- Khi phiếu có mặt hàng nhưng chưa chọn dòng nào, nút Chọn mặt hàng chuyển tiêu điểm đến ô chọn đầu tiên đang hiện. Nếu bộ lọc không có kết quả, nút hiện lại danh sách trước khi chuyển tiêu điểm.
- Thao tác giữ số lượng, giá và các lựa chọn. Một phiếu chỉ có một dòng cũng dùng nhãn Chọn mặt hàng khi dòng đó đã bị bỏ chọn.

## Kiểm thử

- Build production, lint, kiểm tra dấu xung đột, schema, 741 GraphQL operation tĩnh và 33 Vitest phần kho đã qua.
- Chạy qua 17 ca Chromium trước khi chỉnh nhãn. Sau khi rút gọn nhãn và bỏ biểu tượng, đã chạy lại ca tìm kiếm ở 320 × 640 px. Ảnh và phép đo đều xác nhận chữ nằm trọn trong nút.
- Dùng GraphQL mô phỏng cho kiểm thử Chromium. Production, điện thoại thật và trình đọc màn hình chưa được kiểm tra trong phiên này.
