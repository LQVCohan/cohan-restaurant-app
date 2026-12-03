# Nhật ký vấn đề và rủi ro

Mốc đối chiếu ban đầu lúc 14:14 ngày 02/12/2026 (UTC+7). Trạng thái và bằng chứng gắn với SHA hoặc issue/PR đang được đối chiếu.

## Vấn đề và việc mở trên GitHub

| Nguồn | Trạng thái tại mốc chốt | Điều kiện xử lý |
| --- | --- | --- |
| [Issue #1527](https://github.com/LQVCohan/cohan-restaurant-app/issues/1527) | Mở. [PR #1528](https://github.com/LQVCohan/cohan-restaurant-app/pull/1528) đã merge. Ngày 03/12 bổ sung lối xử lý ca thiếu người ở lịch tuần ca cố định. | Issue còn bước kiểm tra trực quan với dữ liệu thật. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-03-schedule-staffing-mobile.md) |
| [Issue #1525](https://github.com/LQVCohan/cohan-restaurant-app/issues/1525) | Mở. Chia ba loại lịch và chuẩn hóa chọn nhân viên/trạng thái. [PR #1526](https://github.com/LQVCohan/cohan-restaurant-app/pull/1526) đã hợp nhất. | Xác nhận nghiệp vụ toàn thời gian, bán thời gian và xoay ca, bao gồm tự xếp lịch. |
| [Issue #1117](https://github.com/LQVCohan/cohan-restaurant-app/issues/1117) | Mở. Checklist hoàn thiện đồ án. | Rà theo mã hiện tại, các luồng demo, kiểm thử và dữ liệu mẫu. |
| [Issue #973](https://github.com/LQVCohan/cohan-restaurant-app/issues/973) | Mở. Xác minh OTP khi đổi email và số điện thoại. | Kiểm chứng luồng xác minh và quyền với tài khoản thử nghiệm. |
| [Issue #856](https://github.com/LQVCohan/cohan-restaurant-app/issues/856) | Mở. Lộ trình camera/AR. | Nghiệm thu từng luồng trên thiết bị được hỗ trợ và cập nhật bằng chứng. |
| [PR #1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533) | Nháp, CI xanh tại `01a167518`. | Review UI/CI và quyết định tích hợp. |
| [PR #1491](https://github.com/LQVCohan/cohan-restaurant-app/pull/1491) | Nháp. Cải thiện đăng nhập và quay về máy quét QR staff trên mobile. | Đối chiếu với main và kiểm tra luồng quay lại máy quét trên thiết bị. |
| [PR #1480](https://github.com/LQVCohan/cohan-restaurant-app/pull/1480) | Mở. Tinh giản trang kết nối thanh toán cho chủ nhà hàng. | Đối chiếu main và kiểm tra trường cần nhập, trạng thái kết nối và chế độ thử. |

## Rủi ro ảnh hưởng đến bàn giao

| Rủi ro | Căn cứ | Điều kiện để bỏ khỏi danh sách theo dõi |
| --- | --- | --- |
| Nhánh chính thiếu xác nhận frontend đầy đủ | CI push main thất bại tại full component. CI PR dùng phạm vi changed code và đã qua ở #1533. [QA](QA.md) | CI push trên SHA tích hợp mới chạy đủ và xanh. |
| Runner cài Chromium có thể lỗi ở các nhánh còn dùng `ubuntu-latest` | Lượt CI #1533 đầu tiên lỗi trên Ubuntu 26.04. Bản ghim ở #1533 đã chạy lại thành công. [Sự cố CI](INCIDENTS.md) | Cấu hình tương thích đã vào nhánh tích hợp và smoke chạy thành công ở đó. |
| Độ mới của hồ sơ Trellis chưa đồng đều | 93 hồ sơ thiếu ngày và 68 mang trạng thái `in_progress` tại mốc main. [Danh mục](TASK_REGISTER.md) | Hồ sơ còn được duy trì có liên kết commit/PR/check và trạng thái đã đối chiếu. |
| Kết quả CI/mock chưa xác nhận môi trường dùng bàn giao | Chưa có SHA môi trường, health/readiness hoặc biên bản restore mục tiêu được đối chiếu. [Log triển khai](RELEASE_DEPLOY.md) · [Log dữ liệu](OPERATIONS_DATA.md) | Ghi lần triển khai/restore, môi trường, kết quả kiểm tra sau thao tác và bằng chứng. |
