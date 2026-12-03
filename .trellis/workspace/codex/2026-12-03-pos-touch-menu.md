# 03/12/2026 · Thêm món POS trên màn hình cảm ứng

Nhánh `feat/pos-touch-menu` nối tiếp `feat/mobile-pos-workspace@a5676c004`. CI của PR bố cục POS đã qua ở cả frontend và backend. [Hồ sơ công việc](../../tasks/12-03-pos-touch-menu/prd.md) · [CI #1538](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47047799574)

- Nút Thêm có vùng chạm tối thiểu 44 px và hoạt động với bàn phím. Một lần bấm thêm một phần khi có giá và mã định lượng bán. Món nhiều lựa chọn hoặc bán theo cân mở hộp tùy chọn. Giá bằng 0 được giữ khi được cấu hình rõ.
- Thẻ món hết giữ trạng thái hiển thị và khóa cả hai thao tác. Cảnh báo tồn kho đã có trong dữ liệu menu được đưa vào quyết định tại thẻ. Hộp chọn món có tên, nhận focus khi mở và trả focus khi đóng.
- Dùng luồng đơn nháp hiện có. API đọc thực đơn và lưu đơn giữ nguyên hợp đồng. Giao dịch thật được kiểm tra riêng.

## Kiểm chứng

- Lint theo cấu hình repo, kiểm tra dấu xung đột, schema và 741 GraphQL operation tĩnh, bản dựng production và 8 test component tập trung đều qua. Bộ component theo thay đổi so với nhánh #1538 không chọn thêm tệp.
- Smoke POS trên Chromium cảm ứng kiểm tra thêm một phần ở 390 px, kích thước nút tối thiểu 44 × 44 px, Tab và Escape trong hộp chọn món, giá trống và giá 0, món hết nguyên liệu và giữ đúng 0,6 kg trong đơn nháp. Luồng POS đổi khu vực và mở yêu cầu thanh toán đúng nhà hàng vẫn qua. Dữ liệu GraphQL dùng mock.
- 11 smoke test Chromium còn lại của dự án cũng qua trên cùng bản dựng production.
