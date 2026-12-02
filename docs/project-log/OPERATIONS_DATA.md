# Nhật ký vận hành, migration và dữ liệu

Mốc 02/12/2026. Mục có mã hoặc hướng dẫn trong repo được ghi theo trạng thái xác minh của môi trường.

## Vận hành và khôi phục

| Hạng mục | Bằng chứng | Trạng thái |
| --- | --- | --- |
| Health và metrics | Các endpoint liveness, readiness và metrics có mô tả trong [Operations Guide](../OPERATIONS_GUIDE.md). | Chưa có kết quả giám sát hoặc kiểm tra health từ môi trường đích tại mốc này. |
| Archive DB mẫu | Archive bàn giao nằm trong cây Git từ 08/07/2026. [Commit archive](https://github.com/LQVCohan/cohan-restaurant-app/commit/a57259446) · [Hướng dẫn restore](../../handover/database/README.md) | Xác nhận file được theo dõi trong Git. Restore và smoke sau restore chưa được chạy trong lần lập nhật ký này. |
| Snapshot cấu hình nhà hàng | [Operations Guide](../OPERATIONS_GUIDE.md) · [Test dịch vụ snapshot](../../cohan-restaurant-backend/tests/services/restaurant-config-backup.service.test.js) | Có luồng snapshot và import trong repo. Hai lỗi test giao diện Backup tại baseline được ghi trong [QA](QA.md). Lần backup/restore thực tế gần nhất chưa xác minh. |
| Upload media | Runbook mô tả local disk và S3-compatible storage. [Operations Guide](../OPERATIONS_GUIDE.md) | Chế độ storage đang dùng, kiểm kê dữ liệu và bằng chứng chuyển dữ liệu ở môi trường đích chưa xác minh. |

## Công cụ migration đã ghi nhận

| Mốc trong Git | Phạm vi và script | Thực thi |
| --- | --- | --- |
| 06/05/2026 | Chỉ mục mã coupon theo nhà hàng. [Script](../../cohan-restaurant-backend/scripts/migrate-coupon-restaurant-code-index.js) · [Commit](https://github.com/LQVCohan/cohan-restaurant-app/commit/d2ea2b22a) | Chưa có bản ghi thực thi môi trường đích. |
| 19/05/2026 | Chuẩn hóa trạng thái nhà hàng. [Script](../../scripts/migrations/backfill-restaurant-statuses.js) · [Commit](https://github.com/LQVCohan/cohan-restaurant-app/commit/23ee382d0) | Chưa có bản ghi thực thi môi trường đích. |
| 05/07/2026 | Bổ sung trạm chế biến cho menu và snapshot item của đơn. [Menu](../../cohan-restaurant-backend/scripts/migrations/20260705-set-prep-station.js) · [Đơn](../../cohan-restaurant-backend/scripts/migrations/20260705-backfill-order-item-prep-station.js) | Chưa có bản ghi thực thi môi trường đích. |
| 07/2026 | Chuyển dữ liệu phân công quản lý sang BrandMembership. [Script](../../cohan-restaurant-backend/scripts/migrate-restaurant-manager-to-brand-membership.js) · [Test](../../cohan-restaurant-backend/tests/scripts/migrate-restaurant-manager-to-brand-membership.test.js) | Chưa có bản ghi thực thi môi trường đích. |
| 12/07/2026 | Migration chỉ mục menu nhiều khung giờ, bổ sung xử lý cho DB mới. [Script](../../cohan-restaurant-backend/scripts/migrateMenuMultiSlotIndexes.js) · [Commit](https://github.com/LQVCohan/cohan-restaurant-app/commit/47146834d) | Chưa có bản ghi thực thi môi trường đích. |

| Mốc trong Git | Công cụ bổ sung | Thực thi |
| --- | --- | --- |
| Trong baseline | [Backfill định vị nhà hàng](../../cohan-restaurant-backend/scripts/backfillRestaurantLocation.js) | Chưa có bản ghi thực thi môi trường đích. |
| Trong baseline | [Dọn trường nhân viên cũ](../../cohan-restaurant-backend/scripts/migration/cleanupStaffFields.js) | Chưa có bản ghi thực thi môi trường đích. |
| Trong baseline | [Chuẩn hóa lịch sử nhà hàng gần đây](../../cohan-restaurant-backend/scripts/migration/normalizeRefRestaurantsRecentHistory.js) | Chưa có bản ghi thực thi môi trường đích. |

Khi chạy thay đổi dữ liệu, ghi thời điểm, SHA, môi trường, phạm vi, kết quả, kiểm tra trước/sau và bằng chứng backup hoặc rollback.
