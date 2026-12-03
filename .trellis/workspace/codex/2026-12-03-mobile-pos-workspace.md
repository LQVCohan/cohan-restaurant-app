# 03/12/2026 · POS trên thiết bị màn hình hẹp

Nhánh `feat/mobile-pos-workspace` bắt đầu từ `main@100dd68ae`. [Hồ sơ công việc](../../tasks/12-03-mobile-pos-workspace/prd.md)

## Thay đổi

- Ở màn hình từ 1.024 px trở xuống, chọn trực tiếp Bàn, Thực đơn hoặc Đơn. Các khu vực dùng chung phiên POS đang mở, giữ món nháp và hiển thị số dòng món trên nút Đơn. Desktop vẫn hiển thị ba cột. Trên điện thoại, các nút đầu trang xếp hai cột. Phần Đơn cuộn được tới nút thanh toán khi màn hình thấp.
- Sửa cách tải đơn từ thông báo thanh toán. POS gửi đúng mã đơn, lấy dữ liệu trả về, đối chiếu nhà hàng đang chọn rồi tải bàn qua luồng hiện có. Khi thành công, màn hình hẹp chuyển về Đơn và focus tới nút Đơn. Khi thất bại, thông báo vẫn mở để người dùng thử lại.
- Gỡ lượt tải Google Fonts trùng trong CSS tải động của màn thanh toán, vì lỗi tải font có thể ngăn POS mở. Giữ nguồn font chung của ứng dụng. Ghim runner CI frontend Ubuntu 24.04 tương thích Chromium của Playwright.
- Cố định ngày chỉ trong test đặt bàn để dữ liệu ngày 07/08 không hết hạn theo ngày chạy CI.

## Kiểm chứng

- Lint theo cấu hình repo, kiểm tra xung đột, schema và 741 operation GraphQL tĩnh, 46 component test theo phạm vi CI đều qua.
- Lượt component phạm vi rộng trước khi hoàn thiện được dừng sau khi gặp các nhóm lỗi đã ghi trong nhật ký QA, gồm Backup, tự xếp lịch, Combo, xác nhận đặt chỗ và giỏ hàng.
- Build production và smoke POS qua. Chromium tại 390 × 844 px xác nhận mở thực đơn bằng bàn phím, giữ món nháp khi đổi khu vực, cuộn đến nút thanh toán, báo lỗi khi sai nhà hàng và mở đúng bàn khi thử lại. Đã kiểm tra nút 44 px ở 320 × 640, bố cục một khu vực ở 768 × 1024 và ba cột ở 1.440 × 900.
- 11 smoke Chromium hiện có cũng qua trong lượt kiểm tra phần còn lại của ứng dụng. Các lượt browser dùng dữ liệu GraphQL giả lập. Giao dịch thật và kiểm thử thiết bị thật chưa được thực hiện.
