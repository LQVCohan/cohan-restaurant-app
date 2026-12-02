# Nhật ký phát hành và triển khai

Mốc 14:14 ngày 02/12/2026 (UTC+7). Một lần build hoặc merge xác nhận SHA của mã nguồn. Ghi nhận phát hành hoặc triển khai cần thêm bằng chứng từ môi trường đích.

| Sự kiện | Mốc và trạng thái | Bằng chứng |
| --- | --- | --- |
| Nhánh tích hợp | `main@ceebf2c91` ngày 01/12. SHA có thể checkout. CI push chưa qua full component. | [Commit](https://github.com/LQVCohan/cohan-restaurant-app/commit/ceebf2c91) · [CI main](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46629736663) |
| Ứng viên cập nhật quản trị | `01a167518` ngày 02/12. CI PR xanh. PR còn nháp. | [PR #1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533) · [CI PR](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46823526173) |
| Phiên bản phát hành | API Releases trả 0 kết quả và remote Git trả 0 tag tại mốc chốt. | [Releases](https://github.com/LQVCohan/cohan-restaurant-app/releases) · [Tags](https://github.com/LQVCohan/cohan-restaurant-app/tags) |
| Lịch sử triển khai | GitHub Deployments trả 0 bản ghi. Bản triển khai bên ngoài GitHub và SHA đang chạy ở staging/production chưa xác minh. | [Deployments API](https://api.github.com/repos/LQVCohan/cohan-restaurant-app/deployments) |
| Kiểm tra sau triển khai | Chưa có kết quả health/readiness, metrics, smoke với dữ liệu môi trường đích hoặc rollback được đối chiếu. | [Operations Guide](../OPERATIONS_GUIDE.md) |

Với mỗi lần triển khai, ghi thời điểm, phiên bản/SHA, môi trường, liên kết pipeline hoặc biên bản, kết quả health và smoke, thay đổi dữ liệu và SHA hoặc bản sao lưu dùng để rollback.
