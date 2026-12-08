# Tiến độ công việc

**Mốc đối chiếu ban đầu lúc 14:14 ngày 02/12/2026 (UTC+7).** Nhánh tích hợp `main` ở [`ceebf2c91`](https://github.com/LQVCohan/cohan-restaurant-app/commit/ceebf2c913fd632035552518766f3073ad8369df), commit lúc 17:45 ngày 01/12/2026 (UTC+7). Khi chốt mốc, GitHub có **3 PR mở (2 nháp) và 5 issue mở**. Trạng thái triển khai production **chưa xác minh**. [PR đang mở](https://github.com/LQVCohan/cohan-restaurant-app/pulls) · [Issue đang mở](https://github.com/LQVCohan/cohan-restaurant-app/issues)

## Cập nhật ngày 08/12/2026 (UTC+7)

- Phiếu chưa chọn mặt hàng có nút đưa tiêu điểm đến ô chọn đầu tiên đang hiện. Nếu tìm kiếm không có kết quả, nút xóa bộ lọc và hiện lại danh sách trước khi đưa tiêu điểm. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-receipt-select-action.md)

- Nhập kho nhanh giữ tiêu điểm ở nút Nhập trong lúc lưu. Sau khi lưu một phần, người dùng có thể bấm Enter để tiếp tục với dòng còn lại. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-receipt-submit-focus.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/48028782174)

- Nếu phiếu đang lọc và chỉ một phần được lưu, màn hình hiện lại mọi dòng còn lại. Các dòng đã lưu được gỡ khỏi phiếu, còn lựa chọn và nội dung của các dòng chưa lưu được giữ lại. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-receipt-reveal-unfinished.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/48022078222)

- Xóa tìm kiếm hiện lại toàn bộ phiếu và đưa tiêu điểm về ô tìm. Các dòng đã chọn và dữ liệu đã điền được giữ lại. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-receipt-clear-search.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/48020268464)

- Khi có dòng đã chọn nằm ngoài bộ lọc, số dòng hiện cạnh nút nhập. Xem cả phiếu bỏ bộ lọc và đưa tiêu điểm đến dòng đầu tiên trong nhóm đó. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-receipt-hidden-selection.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/48018919058)

- Khi lọc phiếu Nhập kho nhanh, có thể chọn hoặc bỏ chọn cùng lúc các dòng đang hiện. Các dòng ở ngoài kết quả giữ nguyên lựa chọn và dữ liệu đã điền. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-receipt-toggle-search-results.md)

- Phiếu từ bốn dòng có thể tìm mặt hàng theo tên có dấu hoặc không dấu. Tìm kiếm giữ lựa chọn và bản nháp. Nếu lưu gặp lỗi ở dòng đang ẩn, phiếu đưa tiêu điểm đến ô lỗi. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-quick-receipt-search.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/48016409028)

- Phiếu nhiều dòng cho phép bỏ chọn hoặc chọn cả nhóm bằng một lần chạm, rồi chọn lại từng dòng nếu cần. Đổi lựa chọn giữ số lượng và giá đã điền. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-quick-receipt-bulk-toggle.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/48013955391)

- Từ cảnh báo kho, Nhập tất cả mở phiếu với mọi dòng được chọn sẵn. Người dùng có thể bỏ chọn từng dòng và chỉ các dòng đã chọn mới được gửi. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-quick-receipt-select-all.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47880898030)

- Tên và mã kho nhận nằm cạnh nút nhập trong Nhập kho nhanh. Thông tin được đọc cùng nút và vẫn thấy khi cuộn hoặc thử lại phiếu lưu một phần. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-08-warehouse-quick-receipt-destination.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47879205909)

## Cập nhật ngày 07/12/2026 (UTC+7)

- Khi sửa phiếu Nhập kho nhanh, tiêu điểm chuyển đến đúng ô cần sửa. Hạn dùng và thời gian riêng được đọc cùng thông báo lỗi. Sau khi lưu một phần, dòng còn lại vẫn có thể sửa nguồn và thời gian riêng. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-receipt-field-feedback.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47873018570)

- Hộp Nhập kho nhanh thu gọn phần đầu trên điện thoại để dành thêm chỗ cho biểu mẫu. Quy tắc nút rộng cả hàng chỉ áp dụng trong trang theo dõi đơn. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-quick-stock-header.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47871112211)

- Phiếu mở từ cảnh báo kho giữ mã riêng cho từng dòng trong suốt lần mở. Nếu máy chủ đã ghi nhưng trình duyệt mất phản hồi, gửi lại cùng nội dung chỉ lấy kết quả tồn. Nếu nội dung đã thay đổi, giao diện yêu cầu đối chiếu lịch sử. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-receipt-idempotency.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47795248999)

- Khi nhập bổ sung chỉ thành công một phần, hộp thoại nêu kết quả cạnh nút nhập, bỏ các dòng đã được xác nhận và giữ thông tin các dòng còn lại. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-stock-receipt-retry.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47787338967)

- Trên điện thoại, các tab kho nằm trong hai cột phía trên cảnh báo. Việc đóng cảnh báo khi chạm tab giữ nguyên vị trí điều hướng. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-mobile-tabs.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47784831958)

- Khi nhà hàng có trên 200 nguyên liệu, Tổng quan kho ghi rõ số tồn và cảnh báo tính trên 200 nguyên liệu đầu tiên theo tên. Trạng thái không có cảnh báo cũng nêu phạm vi đã kiểm tra. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-overview-scope.md)

- Tổng quan kho tra số tồn theo đúng danh sách nguyên liệu đang tính. Bản ghi tồn cũ của những nguyên liệu này vẫn được lấy ngay cả khi nhiều mặt hàng khác có cập nhật mới hơn. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-stock-coverage.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47781663935)

- Tổng quan kho tách số nguyên liệu còn hàng ở ngưỡng cảnh báo khỏi số nguyên liệu đã hết. Tìm theo tên hoặc mã nguyên liệu chỉ lọc danh sách. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-07-warehouse-shortage-counts.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47780372769)

## Cập nhật ngày 05/12/2026 (UTC+7)

- Khi tải tồn kho lỗi, nút Thử lại tải lại phần dữ liệu bị lỗi ngay tại kho đang xem. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-05-warehouse-stock-retry.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47497750424)

- Tổng quan kho hiển thị trạng thái đang tải hoặc lỗi tải tồn. Chỉ số sắp hết và hết hàng chỉ hiện số sau khi tải được dữ liệu. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-05-warehouse-stock-loading.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47495772339)

- Sau khi ngừng sử dụng kho, thông báo nêu tên kho vừa ngừng và kho đang chọn. Tiêu điểm chuyển vào thông báo và kho đang chọn dựa trên danh sách hoạt động đã tải lại. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-retirement-result.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47491338586)

## Cập nhật ngày 04/12/2026 (UTC+7)

- Bước xác nhận ngừng sử dụng hiện tên, mã kho và tác động đến danh sách đang hoạt động. Hủy hoặc Escape trả tiêu điểm về đúng nút ở dòng kho. CI đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-retirement-confirmation.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47301819739)

- Quản lý kho dùng nút Ngừng sử dụng. Khi còn tồn hoặc hàng đang được giữ, lý do hiển thị ngay tại kho liên quan. Kho hoạt động cuối cùng có hướng dẫn thêm kho khác. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-retirement-feedback.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47298598280)

- Khi tạo hoặc sửa kho gặp tên trùng, lỗi hiện dưới ô Tên kho và tiêu điểm trở về ô này. Người dùng có thể đổi tên rồi lưu với mã kho và địa chỉ đã nhập. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-name-conflict.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47291667153)

- Khi máy chủ từ chối tạo hoặc cập nhật kho, biểu mẫu hiển thị lỗi ngay trên nút Lưu, giữ dữ liệu đã nhập và đưa tiêu điểm về nút để người dùng có thể thử lại. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-save-error.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47290619961)

- Biểu mẫu tạo và sửa kho báo lỗi ngay dưới ô Tên kho và đưa tiêu điểm đến ô này khi tên để trống. Sau khi lưu hoặc hủy, tiêu điểm trở về nút Thêm kho hoặc Sửa kho đã mở biểu mẫu. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-form-feedback.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47285568957)

- Hộp quản lý kho tự đưa tiêu điểm bàn phím vào hộp khi mở. Các điều khiển phía sau tạm ngừng nhận tiêu điểm. Khi đóng, tiêu điểm trở lại nút mở. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-dialog-keyboard.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47284369725)

- Hộp quản lý kho cho cuộn biểu mẫu và danh sách trong cùng một vùng. Trên màn hình thấp, quản lý có thể cuộn đến nút Lưu trong khi nút Đóng vẫn ở đầu hộp. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-warehouse-dialog-mobile-scroll.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47278744252)

- Quản lý kho gom thiết lập tiền tệ và tỷ giá vào một mục có thể mở khi cần. VND hoặc USD đang dùng vẫn hiện khi thu gọn. Bộ chọn nhà hàng và kho luôn hiển thị. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-stock-currency-disclosure.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47277654663)

- Thanh thao tác Quản lý kho trên điện thoại hiện rõ “Mẫu nhập” và “Nhập file” cạnh nhau. Cả năm nút thao tác cao tối thiểu 44 px. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-stock-mobile-data-actions.md)

- Tổng quan kho trên điện thoại hiển thị bốn chỉ số trong hai hàng gọn hơn. Nhãn và chú thích rộng hơn, giảm đoạn cuộn xuống cảnh báo bổ sung nguyên liệu. Phần mô tả đầu trang tự xuống dòng trong khung. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-stock-overview-mobile.md)

- Cảnh báo kho đưa nguyên liệu hết hàng lên đầu và mở nhập kho nhanh cho từng nguyên liệu. Có thể nhập theo nhóm từ cùng danh sách. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-stock-shortage-actions.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47176303149)

- Sau khi chốt kiểm kê, màn hình đối chiếu mở danh sách chứng từ cần xử lý. Có tìm theo số phiếu hoặc nguyên liệu, lọc theo trạng thái và phân trang. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-inventory-document-filters.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47168732727)

- Màn hình kiểm đếm tìm theo tên hoặc SKU và lọc ngay các dòng chưa đếm hoặc có chênh lệch. Tiến độ và điều kiện chốt kỳ dựa trên số đã lưu. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-04-inventory-count-filters.md)

## Cập nhật ngày 03/12/2026 (UTC+7)

Đã tích hợp 8 PR vào `main`. Mốc tích hợp sử dụng commit merge cho từng PR và giữ bố cục POS làm tiền đề cho thao tác thêm món cảm ứng. [Nhật ký tích hợp](../../.trellis/workspace/codex/2026-12-03-manager-main-integration.md)

| Hạng mục | Kết quả |
| --- | --- |
| Giao diện quản trị, bàn và đơn hàng | Lớp UI dùng chung và luồng tìm bàn, mở đúng đơn, lọc đơn trên điện thoại đã vào main. [#1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533) · [#1535](https://github.com/LQVCohan/cohan-restaurant-app/pull/1535) · [#1536](https://github.com/LQVCohan/cohan-restaurant-app/pull/1536) |
| Quản lý thực đơn | Có nút báo hết và mở bán lại. Hai luồng QR khóa chọn món đã hết. [#1537](https://github.com/LQVCohan/cohan-restaurant-app/pull/1537) |
| POS trên điện thoại | Có thanh chuyển Bàn, Thực đơn và Đơn, mở đúng bàn từ thông báo và thêm món bằng cảm ứng hoặc bàn phím. [#1538](https://github.com/LQVCohan/cohan-restaurant-app/pull/1538) · [#1539](https://github.com/LQVCohan/cohan-restaurant-app/pull/1539) |
| QR nhân viên và cấu hình thanh toán | Khôi phục lối quay lại máy quét QR sau đăng nhập và ẩn mã tài khoản thanh toán nội bộ khỏi trang nhà hàng. [#1491](https://github.com/LQVCohan/cohan-restaurant-app/pull/1491) · [#1480](https://github.com/LQVCohan/cohan-restaurant-app/pull/1480) |

CI frontend và backend của lần tích hợp đều qua. Đợt giao diện tiếp tục ưu tiên thao tác trong ca và khả năng dùng trên điện thoại. [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47052978746)

### Tiếp tục sau tích hợp

- Đã chỉnh bước tăng giảm khối lượng của món theo kg ngay trong đơn nháp POS. Nhập trực tiếp bằng dấu phẩy hoặc dấu chấm. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-03-pos-draft-weight-edit.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47066959381)
- Hộp xác nhận POS hiển thị bàn hoặc kênh bán, số phần hoặc kg và tổng đơn. Lỗi lưu hiện ngay trong hộp để kiểm tra lại món. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-03-pos-save-confirmation.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47069944420)
- POS hiện lý do chờ ngay cạnh nút Thanh toán khi còn món nháp, món chưa phục vụ xong hoặc thiếu thông tin nhà hàng. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-03-pos-payment-readiness.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47072118521)
- Màn hình thu tiền POS đưa số tiền, phương thức và tiền thối lên đầu, giữ nút xác nhận trong tầm nhìn và cho phép mở chi tiết khi cần. Mã thanh toán online dùng đúng đợt gọi món đã chọn. CI frontend và backend đều qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-03-pos-checkout-layout.md) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47075694321)
- Lịch tuần của khu vực ca cố định liệt kê ca cần bổ sung nhân sự và vị trí còn thiếu. Quản lý có quyền mở thẳng phần thêm người của ca. Danh sách tự cập nhật khi lưu và tải lại lịch. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-03-schedule-staffing-mobile.md)

## Việc cần xử lý tiếp tại mốc 02/12

Thứ tự dưới đây ưu tiên các việc ảnh hưởng đến xác nhận chất lượng và bàn giao tại mốc này.

| Thứ tự | Đầu việc | Trạng thái tại mốc chốt | Điều kiện để chuyển trạng thái |
| --- | --- | --- | --- |
| 1 | Đưa CI nhánh chính về xanh | **Đang vướng.** Backend qua. Frontend lỗi ở bước chạy toàn bộ component test. Chạy lại local cùng SHA tái hiện 16 test lỗi ở 9 tệp. | Đối chiếu nguyên nhân từng nhóm và có lượt CI push mới qua toàn bộ component, build, smoke trên `main`. [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46629736663) · [Chi tiết QA](QA.md) |
| 2 | Chốt lớp giao diện quản trị và theme tối | **PR nháp.** Ở `01a167518`, frontend và backend CI đã qua. Đã hoàn thành lượt kiểm tra giao diện bằng mock. | Review diff và phạm vi CSS, quyết định merge. Kiểm tra cấu hình CI và kết quả sau tích hợp. [PR #1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533) · [Nhật ký phiên](https://github.com/LQVCohan/cohan-restaurant-app/blob/01a167518ee5660860440705a945b05167dc9264/.trellis/workspace/codex/2026-12-02-manager-ui-foundation.md) |
| 3 | Chốt ba workspace lịch và modal thêm nhân viên | **Đã có phần triển khai trên main.** Hai issue còn mở. Suite modal tự xếp lịch có lỗi tái hiện tại baseline. | So checklist issue với các PR đã merge và kiểm tra lại luồng toàn thời gian, bán thời gian, xoay ca và tự xếp. [#1525](https://github.com/LQVCohan/cohan-restaurant-app/issues/1525) · [#1527](https://github.com/LQVCohan/cohan-restaurant-app/issues/1527) |
| 4 | Rà soát PR quét QR staff và trang thanh toán | **Đang mở.** #1491 nháp, #1480 chờ quyết định review. Cả hai có CI xanh trên SHA lịch sử. | Đối chiếu với main mới, xác minh trên thiết bị hoặc sandbox phù hợp nếu tiếp tục. [#1491](https://github.com/LQVCohan/cohan-restaurant-app/pull/1491) · [#1480](https://github.com/LQVCohan/cohan-restaurant-app/pull/1480) |
| 5 | Kiểm chứng trước bàn giao và triển khai | **Chưa xác minh môi trường đích.** Issue bàn giao còn mở. | Đối chiếu checklist với mã hiện tại, chạy demo và restore mẫu, ghi SHA và kết quả staging/production nếu triển khai. [#1117](https://github.com/LQVCohan/cohan-restaurant-app/issues/1117) · [Log triển khai](RELEASE_DEPLOY.md) |
| 6 | OTP thông tin liên hệ và lộ trình AR | **Backlog đang mở.** Hai issue này chưa có người được gán trên GitHub tại mốc chốt. | Xác định tiêu chí nghiệm thu, nhánh và bằng chứng cho từng luồng trước khi cập nhật trạng thái. [#973](https://github.com/LQVCohan/cohan-restaurant-app/issues/973) · [#856](https://github.com/LQVCohan/cohan-restaurant-app/issues/856) |

## Trạng thái theo luồng nghiệp vụ

`Đã có trên main` xác nhận mã hoặc tài liệu đã nằm trong baseline. Bằng chứng QA theo từng phạm vi nằm trong [nhật ký kiểm thử](QA.md).

| Luồng | Hiện trạng và phần còn theo dõi |
| --- | --- |
| Khách hàng, thực đơn và giỏ hàng | Trang chủ khám phá mới đã vào main ngày 20/11. Repo có menu theo khung giờ, biến thể món, đặt món và giỏ hàng. Smoke checkout trên nhánh #1533 đã qua với mock. Ba nhóm Combo, xác nhận đặt chỗ và giỏ hàng còn lỗi trong bộ component rộng. [Trang chủ](https://github.com/LQVCohan/cohan-restaurant-app/commit/593144970) · [Modules Guide](../MODULES_GUIDE.md) |
| Bàn, đặt chỗ, QR và AR | Ba bước ngày 01/12 đã vào main. Sơ đồ theo trạng thái, hàng đợi ưu tiên và mở đơn đang phục vụ khi đủ quyền. Kiểm tra thật trên thiết bị cho PR staff QR và phần nghiệm thu lộ trình AR còn cần bằng chứng. [Mở đơn từ bàn](../../.trellis/tasks/12-01-manager-table-active-orders/prd.md) · [#1491](https://github.com/LQVCohan/cohan-restaurant-app/pull/1491) · [#856](https://github.com/LQVCohan/cohan-restaurant-app/issues/856) |
| Đơn hàng, POS, bếp, in và giao hàng | Đơn hàng quản trị đã có ưu tiên, lọc thống nhất, chi tiết thẻ, giao diện mobile/chế độ bếp và phản hồi thao tác theo theme. Luồng POS, in và giao hàng được mô tả trong repo. Bộ rộng còn lỗi ở metadata giảm giá và hai nhóm POS. [Nhật ký Đơn hàng](../../.trellis/tasks/12-01-manager-orders-theme-states/prd.md) · [Chi tiết QA](QA.md) |
| Dashboard và giao diện quản trị | Năm cải tiến dashboard đã vào main ngày 20/11. Lớp UI dùng chung, focus và tương phản Tài chính nằm trên PR nháp #1533. [Dashboard](../../.trellis/tasks/11-20-manager-sage-hierarchy/prd.md) · [#1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533) |
| Nhân sự, lịch, chấm công, lương và hiệu suất | Luồng nghiệp vụ có mã và tài liệu. Các PR chia workspace lịch và chỉnh bố cục đã merge. Hai issue lịch vẫn mở. Smoke payroll qua trên mock ở #1533. [Các mốc lịch](CHANGELOG.md) · [#1525](https://github.com/LQVCohan/cohan-restaurant-app/issues/1525) · [#1527](https://github.com/LQVCohan/cohan-restaurant-app/issues/1527) |
| Kho, công thức và cấu hình nhà hàng | Repo có nhập/xuất, kiểm kê, chuyển đổi đơn vị, công thức, cấu hình nhà hàng và snapshot. Tồn tại hồ sơ inventory chờ review và chưa có bằng chứng phục hồi môi trường đích trong lượt chốt. [Kiểm kê](../../.trellis/tasks/07-10-inventory-audit-completion/prd.md) · [Log dữ liệu](OPERATIONS_DATA.md) |
| Thanh toán, ví, tài chính và đối soát | Repo có cấu hình MoMo/VNPAY, ví và luồng đối soát. #1480 còn mở. Kết quả tương phản Tài chính thuộc nhánh #1533. Trạng thái giao dịch hoặc merchant production chưa xác minh. [Thanh toán](../payment-merchant-onboarding.md) · [#1480](https://github.com/LQVCohan/cohan-restaurant-app/pull/1480) |
| Khuyến mãi, đánh giá và chatbot | Repo có coupon/promotion, review và AI knowledge/handoff. Smoke AI qua trên dữ liệu mock ở #1533. Khả dụng nhà cung cấp AI tại môi trường đích chưa xác minh. [Modules Guide](../MODULES_GUIDE.md) · [CI #1533](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46823526173) |
| Xác thực, RBAC và audit | Repo có role/permission, scope nhà hàng/thương hiệu và audit. OTP đổi thông tin liên hệ còn trong backlog công khai. [Log bảo mật](SECURITY.md) · [#973](https://github.com/LQVCohan/cohan-restaurant-app/issues/973) |
| Kiểm thử, vận hành và bàn giao | GitHub có CI, tài liệu runbook và archive dữ liệu mẫu. CI main đỏ ở bộ frontend đầy đủ. Release/deploy, restore và health của môi trường đích chưa xác minh. [QA](QA.md) · [Vận hành](OPERATIONS_DATA.md) · [Phát hành](RELEASE_DEPLOY.md) |

## Tiến độ gần nhất trên main

| Ngày | Hạng mục đã vào main | Số hồ sơ Trellis hoàn thành |
| --- | --- | ---: |
| 20/11/2026 | Trang chủ khách hàng, 5 thay đổi Dashboard, 3 thay đổi Đơn hàng | 9 |
| 01/12/2026 | Đơn hàng mobile/chế độ bếp, giao diện và phản hồi thao tác, 3 cải tiến Quản lý bàn | 5 |

Mốc 02/12 của PR nháp #1533 bổ sung một hồ sơ đã hoàn thành xác minh ở cấp nhánh. Hồ sơ đó nằm ở nhánh PR cùng [nhật ký phiên](https://github.com/LQVCohan/cohan-restaurant-app/blob/01a167518ee5660860440705a945b05167dc9264/.trellis/workspace/codex/2026-12-02-manager-ui-foundation.md).

## Cập nhật sau mốc chốt

- 02/12/2026. Đợt tinh gọn giao diện bắt đầu từ luồng **tìm bàn → mở đúng đơn** trên điện thoại. Đã hoàn thành triển khai và xác minh bằng dữ liệu demo trên nhánh `feat/mobile-table-operations`. Đợt này ưu tiên thao tác trong ca. [Hồ sơ Trellis](../../.trellis/tasks/12-02-mobile-table-operations/prd.md) · [Kết quả kiểm thử](../../.trellis/workspace/codex/2026-12-02-mobile-table-operations.md)
- 02/12/2026. [PR Quản lý bàn #1535](https://github.com/LQVCohan/cohan-restaurant-app/pull/1535) đã qua backend. Frontend CI dừng tại hai lỗi Backup tái hiện trên baseline. [Log CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46838100573)
- 02/12/2026. Đợt tinh gọn Quản lý đơn hàng đã hoàn thành kiểm chứng trên nhánh `feat/mobile-order-operations`. Tìm kiếm và thao tác trong ca được đưa lên trước, tác vụ ít dùng gom vào một nhóm. [Hồ sơ Trellis](../../.trellis/tasks/12-02-mobile-order-operations/prd.md) · [Kết quả kiểm thử](../../.trellis/workspace/codex/2026-12-02-mobile-order-operations.md)

## Kiểm kê 318 hồ sơ Trellis trên main

| Trạng thái lưu trong JSON | Số hồ sơ |
| --- | ---: |
| `completed` / `done` / `implemented_verified` | 152 / 7 / 1 |
| `in_progress` | 68 |
| `implemented_unverified` / `implemented` | 57 / 2 |
| `ready_for_review` / `in_review` / `review` | 14 / 9 / 1 |
| `verifying` | 6 |
| `superseded` | 1 |

93 hồ sơ thiếu `createdAt`. Các trạng thái trên phản ánh dữ liệu lưu tại SHA mốc, có thể chênh với GitHub hoặc phần đã vào main. Dùng [Danh mục Trellis](TASK_REGISTER.md) để đối chiếu từng hồ sơ trước khi đóng hoặc mở lại. Tỷ lệ hoàn tất toàn sản phẩm chưa được định nghĩa tại mốc này.
