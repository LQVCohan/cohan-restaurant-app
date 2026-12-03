# Nhật ký quyết định kỹ thuật

Các quyết định dưới đây được ghi lại từ mã, PR hoặc tài liệu. Ngày là mốc tìm được trong nguồn.

| Ngày | Quyết định và lý do | Hệ quả hiện tại |
| --- | --- | --- |
| 03/12/2026 | Dùng hộp thoại HTML và phần mở rộng ngay trong hộp thanh toán POS. Hóa đơn và bộ chọn đợt nằm trong vùng cuộn, nút xác nhận ở chân hộp. [Hồ sơ công việc](../../.trellis/tasks/12-03-pos-checkout-layout/prd.md) | Trình duyệt giữ điều hướng bàn phím trong hộp. Phiên thu tiền online theo đợt gửi danh sách đơn đã chọn và khóa lựa chọn trong lúc xác nhận. |
| 02/12/2026 | Nối lớp UI foundation vào shell quản trị, dùng token theme và kiểm tra focus/tương phản ở trình duyệt. Cách này giữ phạm vi thay đổi trong giao diện quản lý. [#1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533) | PR nháp. Có hai smoke test hồi quy, các trang vẫn dùng luồng dữ liệu hiện có. |
| 02/12/2026 | Ghim runner frontend ở Ubuntu 24.04 vì Playwright trong lockfile hỗ trợ bản này và từ chối Ubuntu 26.04 ở lượt chạy đầu. [`01a167518`](https://github.com/LQVCohan/cohan-restaurant-app/commit/01a167518ee5660860440705a945b05167dc9264) | Đã xác minh ở #1533. Runner trên main vẫn dùng cấu hình cũ tại mốc chốt. |
| 01/12/2026 | Tái sử dụng truy vấn active session order và deep link chi tiết từ trang Bàn. Scope giữ theo nhà hàng/bàn và kiểm tra quyền xem đơn. [Trellis](../../.trellis/tasks/12-01-manager-table-active-orders/prd.md) | Một đơn mở trực tiếp, nhiều đơn mở bộ chọn. Có trạng thái rỗng và thử lại. Đã vào main. |
| 20/11/2026 | Dùng bộ token sage có sẵn cho Dashboard. Cải tiến phân cấp nội dung theo tác vụ và kỳ báo cáo. [Trellis](../../.trellis/tasks/11-20-manager-sage-hierarchy/prd.md) | Dashboard cập nhật đã vào main. |
| 17/07/2026 | Chia workspace lịch theo ba mô hình làm việc để thể hiện đúng quy tắc lịch và chọn nhân viên. [Issue #1525](https://github.com/LQVCohan/cohan-restaurant-app/issues/1525) · [PR #1526](https://github.com/LQVCohan/cohan-restaurant-app/pull/1526) | Thay đổi tích hợp, issue theo dõi vẫn mở. |
| 07/07/2026 | Chuẩn hóa client Gemini 3.5 Flash trong đợt thống nhất nhà cung cấp AI. [`26259bcbc`](https://github.com/LQVCohan/cohan-restaurant-app/commit/26259bcbc) · [Trellis](../../.trellis/tasks/07-07-remove-openai-gemini-35/prd.md) | Cấu hình môi trường và smoke AI phải được đối chiếu khi thay nhà cung cấp/mô hình. |
| 01/06/2026 | Tài liệu hóa mô hình single-server với frontend tĩnh, API sau reverse proxy và MongoDB. [PR #912](https://github.com/LQVCohan/cohan-restaurant-app/pull/912) | Runbook ghi điều kiện triển khai. Trạng thái máy đang phục vụ xem ở [log triển khai](RELEASE_DEPLOY.md). |
