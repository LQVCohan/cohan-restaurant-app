# Nhật ký kiểm thử và CI

Bảng kiểm và cách chạy theo module nằm trong [QA Guide](../QA_GUIDE.md). Trạng thái dưới đây gắn với đúng SHA và môi trường kiểm tra.

| Mốc | Phạm vi | Kết quả và bằng chứng |
| --- | --- | --- |
| 03/12/2026 · Tích hợp 8 PR | Bản dựng kết hợp | Build, 500 unit test, 45 test trọng tâm và 14 smoke Chromium qua. Hai smoke được chạy lại tuần tự sau khi vượt thời gian ở lượt chạy đồng thời. [Nhật ký tích hợp](../../.trellis/workspace/codex/2026-12-03-manager-main-integration.md) |
| 03/12/2026 · Nhánh `feat/pos-touch-menu` | Thêm món POS bằng cảm ứng | Build production, 8 test component POS, 741 GraphQL operation tĩnh và 12 smoke test Chromium, gồm luồng POS cảm ứng đã qua. [Nhật ký phiên](../../.trellis/workspace/codex/2026-12-03-pos-touch-menu.md) |
| 03/12/2026 · PR #1538 | POS màn hình hẹp | 46 component test theo phạm vi, 741 GraphQL operation tĩnh và smoke POS đã qua. CI frontend và backend đều qua. [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47047799574) |
| 03/12/2026 · Nhánh `feat/menu-stock-actions` | Thẻ món quản trị và hai luồng QR | Build, 15 test component theo phần thay đổi, 3 test backend gọi món QR demo, 11 smoke Chromium và 741 GraphQL operation tĩnh đều qua. [Nhật ký kiểm thử](../../.trellis/workspace/codex/2026-12-03-menu-stock-actions.md) |
| 03/12/2026 · PR #1536 | Giao diện Đơn hàng trên điện thoại | CI frontend và backend đều qua. [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46840854734) |
| 03/12/2026 · PR #1535 | Quản lý bàn trên điện thoại | CI backend qua. Frontend dừng ở hai test Backup cũng lỗi trên baseline. [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46838100573) |
| 03/12/2026 · PR #1537 | Báo hết món và mở bán lại | CI frontend và backend đều qua. [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/47043939775) |
| 02/12/2026 · PR #1533 · `01a167518` | GitHub Actions trên runner frontend Ubuntu 24.04 | Frontend và backend qua, gồm build và smoke. [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46823526173) |
| 02/12/2026 · PR #1533 · `a5a56ea1a` | GitHub Actions trước khi ghim runner | Backend qua. Frontend qua bước kiểm tra mã và build, dừng ở cài Chromium trên Ubuntu 26.04, smoke bị bỏ qua. [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46822992183) |
| 02/12/2026 · Nhánh #1533, Cloud | Kiểm tra riêng phần giao diện quản trị | Lint, conflict scan, schema và 741 GraphQL operation tĩnh, build, 63 test component trọng tâm, 13 smoke trên bản production local và 36 lượt mở trang đều qua. Sáu trang × ba viewport × hai theme. Browser dùng GraphQL mock. [Nhật ký chi tiết](https://github.com/LQVCohan/cohan-restaurant-app/blob/01a167518ee5660860440705a945b05167dc9264/.trellis/workspace/codex/2026-12-02-manager-ui-foundation.md) |
| 02/12/2026 · Kiểm tra baseline `ceebf2c91`, Cloud | Vitest đối chiếu 9 tệp lỗi | Lượt full component trên nhánh #1533 ghi 1.129 qua, 11 bỏ qua, 16 lỗi. Chạy lại đúng 9 tệp tại main tái hiện cùng 16 lỗi. Số liệu này thuộc lần chạy local. [Nhật ký đối chiếu](https://github.com/LQVCohan/cohan-restaurant-app/blob/01a167518ee5660860440705a945b05167dc9264/.trellis/workspace/codex/2026-12-02-manager-ui-foundation.md) |
| 01/12/2026 · `main@ceebf2c91` | GitHub Actions trên push main | Backend qua. Frontend dừng ở job chạy bộ component đầy đủ. [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46629736663) |
| 01/12/2026 · `ceebf2c91` | Tính năng mở đơn đang phục vụ từ bàn | Trellis ghi 50 frontend, 25 backend theo phạm vi, 741 GraphQL operations, build và sáu lượt Chromium mock đã qua. [Bằng chứng trong task](../../.trellis/tasks/12-01-manager-table-active-orders/prd.md) |
| 07/2026 · #1491, #1480 | CI của SHA lịch sử từng PR | Lượt hiện có thành công. Phạm vi là SHA lúc đó. [CI #1491](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/29296084266) · [CI #1480](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/29293744994) |

Các nhóm có test lỗi local tại baseline gồm Backup (2), hành động bàn POS (1), dock tách bàn POS (1), dải menu (1), metadata giảm giá (2), tự xếp lịch (3), Combo phía khách (3), xác nhận đặt chỗ (1) và giỏ hàng (2). Để đối chiếu số liệu, giữ SHA và phiên bản môi trường khi chạy lại.

Lệnh đã dùng để kiểm tra ở mốc 02/12 gồm `npm run lint`, `npm run check:conflicts`, `npm run check:graphql`, `npm run build`, `npm run test:component -- --maxWorkers=2` và smoke Playwright với Chromium. Full component trên nhánh tích hợp, xác nhận thiết bị thật, dữ liệu hoặc giao dịch production và restore staging cần kết quả riêng theo phạm vi.
