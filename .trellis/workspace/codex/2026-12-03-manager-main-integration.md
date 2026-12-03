# 03/12/2026 · Tích hợp giao diện quản trị vào main

Tích hợp 8 PR theo thứ tự #1480, #1491, #1533, #1535, #1536, #1537, #1538 và #1539 trên `main@100dd68ae`. [Hồ sơ công việc](../../tasks/12-03-manager-main-integration/prd.md)

- Giải quyết xung đột màn thanh toán bằng cách đưa phần hiển thị giản lược của #1480 vào, giữ dữ liệu kiểm thử chi tiết từ main. Các mã nội bộ của tài khoản nền tảng được ẩn. Thông tin đã che của tài khoản nhà hàng, chế độ thử và dữ liệu gửi API vẫn được kiểm tra.
- Kết hợp nhật ký từ các nhánh quản lý bàn, đơn hàng, thực đơn và POS. Giữ từng commit merge để đối chiếu với PR gốc.
- Cập nhật test Backup theo quy trình tạo checklist rồi tải file sau khi đủ xác nhận đã lưu. Test lịch mở màn hình preview trước khi xét ghi đè. Test Combo, giỏ và dải thực đơn dùng nhãn hoặc module hiện tại. Shim icon dùng trong kiểm thử bổ sung Armchair cho xác nhận đặt bàn.

## Xác minh bản tích hợp

- Bản dựng production, lint theo cấu hình repo, kiểm tra dấu xung đột và schema cùng 741 GraphQL operation tĩnh đã qua.
- 45 test trọng tâm qua, gồm Backup, xác nhận đặt bàn, giỏ, Combo, lịch, dải thực đơn, cấu hình thanh toán và lối vào QR nhân viên. Bộ unit có 500 test qua và Vitest báo 3 cảnh báo async leak.
- Cả 14 smoke Chromium qua trong hai lượt. Hai bài vượt thời gian ở lượt chạy đồng thời và qua khi chạy lại tuần tự. Browser dùng GraphQL mock, chưa xác nhận dữ liệu triển khai thực tế.
- GitHub xác nhận cả 8 PR ở trạng thái Merged. CI push trên `main@a55bb84d7` qua cả frontend và backend. Lượt component local có 1.153 ca qua, 11 bỏ qua và một ca Chatbot lỗi khi chờ thông báo. Khi chạy lại riêng Backup và Chatbot, cả 49 ca đều qua. [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47052978746)
