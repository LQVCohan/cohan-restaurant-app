# Nhật ký tinh gọn Quản lý đơn hàng, 02/12/2026

- Nhánh `feat/mobile-order-operations` từ `main@100dd68ae`.
- Đưa tìm kiếm, chi nhánh và trạng thái lên trước; giữ Chế độ Bếp và Đơn mới hiển thị. Lịch sử, Đơn đặt trước, Cài đặt và Xuất CSV nằm trong **Tác vụ khác**.
- Lọc thêm mở khi cần ở cả desktop và mobile, hiển thị tín hiệu khi còn lọc. Nút xóa chỉ hiện khi có điều kiện. Số lượng theo nhóm bỏ nhóm bằng 0. Giữ lối nhảy đến đơn cần xử lý, quyền truy cập, phạm vi dữ liệu và quy tắc cập nhật đơn.
- Đối chiếu test metadata giảm giá với nhãn tiếng Việt hiện tại và module thực sự xuất CSV. Ghim runner frontend vào Ubuntu 24.04 để Playwright cài Chromium.
- Kiểm tra lại [CI của PR Quản lý bàn #1535](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46838100573). Backend qua. Frontend dừng ở hai test Backup đã tái hiện ở baseline, gồm tạo bản sao lưu thủ công và tải file xuất. Nhánh Đơn hàng tách từ main và không sửa module Backup.

## Kiểm chứng

- 53 test trong module Đơn hàng và 19 test theo lệnh CI scoped component đã qua. Lint, conflict scan, schema/resolver, 741 GraphQL operation tĩnh và build production đã qua.
- Chromium kiểm tra khung 320 × 640, 390 × 844, 667 × 375, 768 × 1024 và 1440 × 900 trên bản production. Lọc thêm, xóa lọc, giữ bộ lọc khi thoát Bếp và trả focus về nút mở Bếp đều đạt. Kiểm tra ở 390 px còn xác nhận lối nhảy đến đơn ưu tiên và nội dung CSV theo bộ lọc.
- Cùng bộ đơn giả lập ở 390 × 844, tọa độ đầu ô tìm đơn giảm từ 299 xuống 215 px. Đầu thẻ đơn đầu tiên giảm từ 781 xuống 621 px. Đây là số đo bố cục trên trình duyệt, chưa có số liệu thao tác từ ca thật.
- 11 smoke test trên build production đã qua. Kiểm tra trình duyệt dùng GraphQL mock.
