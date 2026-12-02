# Nhật ký tinh gọn Quản lý bàn trên điện thoại, 02/12/2026

## Phạm vi

- Nhánh `feat/mobile-table-operations` từ `main@100dd68ae`. Ưu tiên luồng tìm bàn và mở đúng đơn khi đang phục vụ.
- Rút gọn header, dùng bộ lọc tầng dạng select, đưa tìm bàn và trạng thái lên trước danh sách. Thiết kế sơ đồ, thêm bàn/tầng, loại bàn, VR toàn quán và xem thử bàn nằm trong nhóm **Thiết lập bàn**. Hàng đợi ưu tiên xuất hiện khi có công việc.
- Giữ truy vấn và quyền hiện hành. Bộ chọn nhiều đơn thêm tên chi nhánh, thời điểm và ghi chú từng đơn. Bộ resolver hiện gắn `customerInfo` theo bàn nên tên khách từ nguồn đó có thể giống nhau giữa các đơn. Ghi chú theo đơn giúp phân biệt khi có dữ liệu.
- Ghim runner CI frontend ở Ubuntu 24.04 để Playwright cài Chromium. Lỗi phiên bản runner đã được xác nhận trên [lượt CI trước](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46822992183).

## Kiểm chứng

- 33 test Vitest frontend trọng tâm và 6 test backend cho phạm vi đơn phục vụ/đặt trước đã qua.
- `npm run check:conflicts`, kiểm tra GraphQL schema/resolvers và 741 operation tĩnh, `npm run build` và `git diff --check` đã qua.
- Chromium trên build production đã qua ở các chiều rộng 375, 390, 430, 768 và 1440 px. Kịch bản dùng dữ liệu giả lập, kiểm tra thao tác bàn phím cho nhóm thiết lập, mở đúng đơn từ bộ chọn nhiều đơn và mở thẳng đơn ở chi nhánh khác khi bàn trùng mã.
- Trong cùng kịch bản 390 × 844 px với hai bàn, tọa độ tính từ đầu trang của ô tìm bàn đi từ 920 xuống 291 px và nút mở đơn đầu tiên từ 1.471 xuống 670 px. Cả hai hiện trong khung nhìn đầu với dữ liệu này. Đây là số đo bố cục trong Chromium, chưa đo thời gian hoàn thành của người dùng thực.
- Bộ Playwright smoke hiện có đã qua 11/11 trên build production. Bộ test component toàn repo và một ca làm thật nằm ngoài phạm vi kiểm chứng local.
