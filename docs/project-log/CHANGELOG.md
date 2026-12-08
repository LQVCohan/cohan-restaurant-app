# Lịch sử thay đổi

Các mốc chọn lọc từ commit và hồ sơ Trellis có thể kiểm chứng. Ngày ghi dưới đây là ngày của mốc code; thông tin phát hành theo phiên bản nằm trong [log phát hành](RELEASE_DEPLOY.md). [Lịch sử main tại mốc chốt](https://github.com/LQVCohan/cohan-restaurant-app/commits/ceebf2c913fd632035552518766f3073ad8369df)

## Đã tích hợp ngày 08/12/2026

- Khi chưa chọn dòng, nút Chọn mặt hàng đưa tiêu điểm đến ô chọn để bắt đầu. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-receipt-select-action/prd.md)

- Nút Nhập giữ tiêu điểm khi chờ phản hồi để người dùng có thể thử lại ngay bằng bàn phím. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-receipt-submit-focus/prd.md)

- Sau khi lưu một phần, Nhập kho nhanh tự xóa bộ lọc để hiện các dòng còn lại. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-receipt-reveal-unfinished/prd.md)

- Phiếu Nhập kho nhanh có nút Xóa tìm kiếm ngay cạnh ô tìm. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-receipt-clear-search/prd.md)

- Phiếu Nhập kho nhanh báo số dòng đã chọn ngoài kết quả tìm kiếm và có nút Xem cả phiếu cạnh nút nhập. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-receipt-hidden-selection/prd.md)

- Phiếu Nhập kho nhanh cho phép chọn hoặc bỏ chọn riêng các kết quả tìm kiếm. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-receipt-toggle-search-results/prd.md)

- Phiếu Nhập kho nhanh từ bốn dòng có ô tìm theo tên và tự hiện lại dòng lỗi khi lưu. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-quick-receipt-search/prd.md)

- Phiếu Nhập kho nhanh nhiều dòng có nút chọn hoặc bỏ chọn cả nhóm. Dữ liệu đã điền được giữ khi đổi lựa chọn. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-quick-receipt-bulk-toggle/prd.md)

- Nút Nhập tất cả trong cảnh báo kho chọn sẵn mọi dòng trong phiếu. Có thể bỏ chọn từng dòng trước khi gửi. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-quick-receipt-select-all/prd.md)

- Nhập kho nhanh hiện tên và mã kho nhận cạnh nút nhập, kể cả khi thử lại sau khi lưu một phần. [Hồ sơ công việc](../../.trellis/tasks/12-08-warehouse-quick-receipt-destination/prd.md)

## Đã tích hợp ngày 07/12/2026

- Phiếu Nhập kho nhanh đưa tiêu điểm đến đúng ô lỗi và mở thông tin lô khi cần. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-receipt-field-feedback/prd.md)

- Tiêu đề Nhập kho nhanh vừa một dòng trên điện thoại. Nút Đóng giữ vùng chạm 44 × 44 px. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-quick-stock-header/prd.md)

- Khi thử lại trong cùng phiếu nhập bổ sung, máy chủ nhận diện dòng đã ghi để tránh cộng tồn lần nữa nếu lần gửi trước bị mất phản hồi. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-receipt-idempotency/prd.md)

- Nhập bổ sung từ Tổng quan kho giữ dữ liệu các dòng còn lại khi phiếu lưu được một phần. Dòng đã lưu không xuất hiện khi nhập lại. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-stock-receipt-retry/prd.md)

- Thanh kho trên điện thoại hiện đủ bốn tab trong hai cột. Có thể mở Kiểm kê ngay khi danh sách cảnh báo đang mở. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-mobile-tabs/prd.md)

- Tổng quan kho hiển thị phạm vi 200 nguyên liệu khi danh sách còn dữ liệu ngoài giới hạn. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-overview-scope/prd.md)

- Cảnh báo tổng quan kho lấy bản ghi tồn theo mã nguyên liệu và kho đang chọn. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-stock-coverage/prd.md)

- Tổng quan kho tách số nguyên liệu Sắp hết và Hết hàng. Danh sách bổ sung tập hợp cả hai nhóm. [Hồ sơ công việc](../../.trellis/tasks/12-07-warehouse-shortage-counts/prd.md)

## Đã tích hợp ngày 05/12/2026

- Tổng quan kho có nút Thử lại cạnh thông báo lỗi. [Hồ sơ công việc](../../.trellis/tasks/12-05-warehouse-stock-retry/prd.md)

- Tổng quan kho phân biệt đang tải, lỗi tải và tồn đã xác nhận khi đổi kho. [Hồ sơ công việc](../../.trellis/tasks/12-05-warehouse-stock-loading/prd.md)

- Kết quả ngừng sử dụng kho cho biết kho vừa ngừng và kho đang được chọn. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-retirement-result/prd.md)

## Đã tích hợp ngày 04/12/2026

- Hộp xác nhận Ngừng sử dụng kho hiển thị tên, mã kho và chọn sẵn nút Hủy cho bàn phím. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-retirement-confirmation/prd.md)

- Hộp quản lý kho dùng nhãn Ngừng sử dụng và hiện lý do bị chặn ngay trên dòng kho. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-retirement-feedback/prd.md)

- Biểu mẫu tạo và sửa kho hiển thị lỗi trùng tên ngay tại ô Tên kho. Máy chủ trả mã lỗi riêng cho trường hợp này. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-name-conflict/prd.md)

- Lỗi khi gửi biểu mẫu tạo hoặc sửa kho hiển thị cạnh nút Lưu. Người dùng có thể thử lại với dữ liệu đang nhập. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-save-error/prd.md)

- Biểu mẫu kho hiển thị lỗi thiếu tên tại ô cần sửa, giữ các trường đã nhập và trả tiêu điểm về nút mở biểu mẫu sau khi lưu hoặc hủy. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-form-feedback/prd.md)

- Hộp quản lý kho đưa tiêu điểm vào nút Đóng khi mở và trả về nút Quản lý khi đóng. Tab và Shift+Tab thao tác trong hộp. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-dialog-keyboard/prd.md)

- Hộp quản lý kho dùng một vùng cuộn cho biểu mẫu và danh sách. Tiêu đề và nút Đóng nằm ngoài vùng cuộn. [Hồ sơ công việc](../../.trellis/tasks/12-04-warehouse-dialog-mobile-scroll/prd.md)

- Tiền tệ và tỷ giá trong Quản lý kho nằm chung trong một mục thu gọn. Mục hiển thị loại tiền đang dùng, có thể mở bằng chạm hoặc bàn phím. [Hồ sơ công việc](../../.trellis/tasks/12-04-stock-currency-disclosure/prd.md)

- Thanh thao tác kho trên điện thoại đặt “Mẫu nhập” và “Nhập file” cùng một hàng, có nhãn chữ. Hai định dạng Excel và CSV nằm chung nhóm xuất danh sách. [Hồ sơ công việc](../../.trellis/tasks/12-04-stock-mobile-data-actions/prd.md)

- Thẻ chỉ số kho trên điện thoại dùng hai cột, dành trọn chiều ngang thẻ cho nhãn và chú thích. Biểu tượng nằm cạnh số lượng. Mô tả đầu trang vừa chiều ngang màn hình. [Hồ sơ công việc](../../.trellis/tasks/12-04-stock-overview-mobile/prd.md)

- Danh sách cảnh báo kho xếp mặt hàng hết lên đầu và mở phiếu nhập nhanh theo từng nguyên liệu hoặc theo nhóm. [Hồ sơ công việc](../../.trellis/tasks/12-04-stock-shortage-actions/prd.md)

- Đối chiếu chứng từ kho có danh sách cần xử lý, tìm kiếm, lọc và phân trang. Trạng thái hiển thị phản ánh kết quả đã lưu. [Hồ sơ công việc](../../.trellis/tasks/12-04-inventory-document-filters/prd.md)

- Kiểm đếm kho có ô tìm kiếm và bộ lọc theo số đã lưu. Bản nháp của cùng một nguyên liệu được giữ riêng theo kỳ. [Hồ sơ công việc](../../.trellis/tasks/12-04-inventory-count-filters/prd.md)

## Đã tích hợp ngày 03/12/2026

- Lịch tuần của khu vực ca cố định có danh sách ca cần bổ sung, kèm vị trí còn thiếu và lối mở thẳng phần thêm người của đúng ca. [Hồ sơ công việc](../../.trellis/tasks/12-03-schedule-staffing-mobile/prd.md)

- Màn hình thu tiền POS ưu tiên tổng cần thu và phương thức. Thu ngân xem tiền thối bên cạnh tiền khách đưa, mở hóa đơn khi cần và theo dõi xác nhận chuyển khoản trong hộp. Thanh toán online theo đợt dùng danh sách đơn đã chọn. [Hồ sơ công việc](../../.trellis/tasks/12-03-pos-checkout-layout/prd.md)

- POS cho biết lý do chưa thể thanh toán và khóa nút đến khi đáp ứng điều kiện hiện có. [Hồ sơ công việc](../../.trellis/tasks/12-03-pos-payment-readiness/prd.md)

- Hộp xác nhận lưu đơn POS hiển thị đúng đơn vị và giữ lỗi cạnh nút lưu. Lưu đơn yêu cầu mọi dòng món hợp lệ. [Hồ sơ công việc](../../.trellis/tasks/12-03-pos-save-confirmation/prd.md)

- Đơn nháp POS cho phép tăng giảm từng 0,1 kg hoặc nhập trực tiếp khối lượng. [Hồ sơ công việc](../../.trellis/tasks/12-03-pos-draft-weight-edit/prd.md)

- Quản lý thực đơn có nút báo hết và mở bán lại ngay trên thẻ. Hai luồng gọi món QR hiển thị trạng thái hết món hoặc thiếu nguyên liệu và khóa thao tác chọn. [Hồ sơ công việc](../../.trellis/tasks/12-03-menu-stock-actions/prd.md)
- POS hiển thị nút Thêm trên thẻ món có một lựa chọn bán theo phần. Món cân ký hoặc có nhiều lựa chọn mở hộp chọn món. Món hết nguyên liệu giữ trạng thái hết và khóa thêm. [Hồ sơ công việc](../../.trellis/tasks/12-03-pos-touch-menu/prd.md)
- POS màn hình hẹp có thanh chuyển Bàn, Thực đơn và Đơn. Mở yêu cầu thanh toán từ thông báo sẽ tải đúng bàn và đưa người dùng về khu vực Đơn. [Hồ sơ công việc](../../.trellis/tasks/12-03-mobile-pos-workspace/prd.md)

- Tích hợp cập nhật giao diện quản trị, bàn, đơn, máy quét QR nhân viên và kết nối thanh toán cùng các phần thực đơn và POS. [Nhật ký tích hợp](../../.trellis/workspace/codex/2026-12-03-manager-main-integration.md)

## Bằng chứng kiểm thử ngày 02/12/2026

- #1533, `01a167518`: UI foundation quản trị, focus bàn phím, tương phản Tài chính chế độ tối, hai test hồi quy và runner Ubuntu 24.04 cho CI frontend. [PR nháp](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533)

## Đã vào main

| Ngày | Thay đổi | Bằng chứng |
| --- | --- | --- |
| 01/12/2026 | Mở đơn đang phục vụ từ bàn theo phạm vi và quyền | [`ceebf2c91`](https://github.com/LQVCohan/cohan-restaurant-app/commit/ceebf2c91) |
| 01/12/2026 | Hàng đợi ưu tiên cho bàn và sơ đồ theo trạng thái vận hành | [`b5b0a5d23`](https://github.com/LQVCohan/cohan-restaurant-app/commit/b5b0a5d23) · [`fccdbb14d`](https://github.com/LQVCohan/cohan-restaurant-app/commit/fccdbb14d) |
| 01/12/2026 | Theme và trạng thái Đơn hàng, giao diện mobile và workspace bếp | [`6533e68f4`](https://github.com/LQVCohan/cohan-restaurant-app/commit/6533e68f4) · [`fa2c89bb9`](https://github.com/LQVCohan/cohan-restaurant-app/commit/fa2c89bb9) |
| 20/11/2026 | Ưu tiên đơn cần xử lý, bộ lọc và số kết quả, bố cục thẻ và chi tiết | [`b20599a0c`](https://github.com/LQVCohan/cohan-restaurant-app/commit/b20599a0c) · [`e17f2671c`](https://github.com/LQVCohan/cohan-restaurant-app/commit/e17f2671c) · [`c6f174b88`](https://github.com/LQVCohan/cohan-restaurant-app/commit/c6f174b88) |
| 20/11/2026 | Dashboard với hàng đợi tác vụ, hoạt động theo kỳ, toolbar gọn, trạng thái responsive và màu sage dùng chung | [Range 5 commit dashboard](https://github.com/LQVCohan/cohan-restaurant-app/compare/593144970...3b92e3e3f) |
| 20/11/2026 | Thiết kế lại trang chủ khám phá cho khách hàng | [`593144970`](https://github.com/LQVCohan/cohan-restaurant-app/commit/593144970) |
| 17/07/2026 | Chia ba workspace lịch, cập nhật modal thêm nhân sự và thu gọn bố cục lịch toàn thời gian | [#1526](https://github.com/LQVCohan/cohan-restaurant-app/pull/1526) · [#1528](https://github.com/LQVCohan/cohan-restaurant-app/pull/1528) đến [#1532](https://github.com/LQVCohan/cohan-restaurant-app/pull/1532) |
| 10–12/07/2026 | Rà soát luồng MoMo/VNPAY, tinh giản kết nối, cứng hóa idempotency giao dịch tiền, mở rộng vận hành bảng lương | [Payment QA](../../.trellis/tasks/payment-provider-flow-audit-20260710/prd.md) · [Giao dịch](../../.trellis/tasks/07-12-unify-all-payment-idempotency/prd.md) · [Payroll](../../.trellis/tasks/07-11-payroll-management-flow-audit/prd.md) |
| 05–08/07/2026 | Định tuyến món theo trạm chế biến, chuẩn hóa Gemini và thêm archive DB mẫu bàn giao | [`b55b37cdb`](https://github.com/LQVCohan/cohan-restaurant-app/commit/b55b37cdb) · [`26259bcbc`](https://github.com/LQVCohan/cohan-restaurant-app/commit/26259bcbc) · [`a57259446`](https://github.com/LQVCohan/cohan-restaurant-app/commit/a57259446) |
| 05–06/2026 | Mở rộng role/permission guard, chuẩn hóa trạng thái nhà hàng và ghi hướng dẫn triển khai single-server | [#265](https://github.com/LQVCohan/cohan-restaurant-app/pull/265) · [`23ee382d0`](https://github.com/LQVCohan/cohan-restaurant-app/commit/23ee382d0) · [#912](https://github.com/LQVCohan/cohan-restaurant-app/pull/912) |
| 01–04/2026 | Sửa lưu đơn POS, đồng bộ logic role và bổ sung test POS/order | [#18](https://github.com/LQVCohan/cohan-restaurant-app/pull/18) · [#105](https://github.com/LQVCohan/cohan-restaurant-app/pull/105) · [#207](https://github.com/LQVCohan/cohan-restaurant-app/pull/207) |
| 10–12/2025 | Từng bước bổ sung login/register, đặt bàn/đặt món, kho và công thức, POS, tracking đơn, giao diện tài chính và nhân sự | [Đặt bàn và món](https://github.com/LQVCohan/cohan-restaurant-app/commit/fad7b0dca) · [POS](https://github.com/LQVCohan/cohan-restaurant-app/commit/4b4ef3716) · [Tracking](https://github.com/LQVCohan/cohan-restaurant-app/commit/bf3bcfeb9) · [Tài chính/Nhân sự](https://github.com/LQVCohan/cohan-restaurant-app/commit/be1e8a4ae) |
| 07–09/2025 | Khởi tạo repo, model Menu/Restaurant, dashboard và quản lý bàn | [Khởi tạo](https://github.com/LQVCohan/cohan-restaurant-app/commit/d60434dce) · [Model](https://github.com/LQVCohan/cohan-restaurant-app/commit/4b54a66d7) · [Quản trị](https://github.com/LQVCohan/cohan-restaurant-app/commit/44dfbb215) |
