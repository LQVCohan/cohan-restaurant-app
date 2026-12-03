# 04/12/2026 · Bổ sung nguyên liệu từ cảnh báo kho

Bắt đầu từ `main@c7fc0c49d`. [Hồ sơ công việc](../../tasks/12-04-stock-shortage-actions/prd.md) · [CI đối chiếu chứng từ](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47168732727)

- Chạm hoặc bấm vào cảnh báo để mở danh sách. Mặt hàng hết được xếp trước. Trên điện thoại danh sách mở ngay dưới nút cảnh báo. Thanh kho và nút nhập được giới hạn theo chiều rộng màn hình.
- Quản lý có quyền mở phiếu nhập cho đúng nguyên liệu hoặc nhập cả nhóm. Tài khoản chỉ xem vẫn thấy trạng thái và tồn khả dụng. Escape đóng danh sách và trả tiêu điểm về nút mở.
- Phiếu nhập tái sử dụng quy đổi số lượng, chi phí và xác minh quyền của luồng nhập kho hiện có. Dữ liệu tồn tải lại sau khi lưu.

## Kiểm chứng

- Build production, lint theo cấu hình dự án và lint các tệp JavaScript thay đổi, kiểm tra xung đột, schema và 741 operation GraphQL tĩnh đều qua.
- Mười bốn test Vitest và ba P1 Chromium qua. Kiểm tra thứ tự ưu tiên, lối nhập một dòng và theo nhóm, quyền chỉ xem và Escape. Chromium ở 320 và 390 px kiểm tra thao tác chạm, biến nhập chỉ gồm nguyên liệu được chọn và cảnh báo giảm sau khi nạp lại tồn.
- Kiểm thử dùng GraphQL giả lập. Thiết bị thật, giao dịch thật và trạng thái triển khai production chưa được xác minh.
