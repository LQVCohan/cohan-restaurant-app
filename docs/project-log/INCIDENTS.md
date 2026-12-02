# Nhật ký sự cố

Các sự cố đã xác minh tại mốc 02/12/2026 được ghi theo tác động và bằng chứng phục hồi.

| Ngày phát hiện | Sự cố | Tác động và trạng thái | Khắc phục hoặc điều kiện đóng |
| --- | --- | --- | --- |
| 01/12/2026 | CI push main lỗi bước Full component tests | Cản xác nhận frontend và smoke trên SHA main. Backend qua. **Còn mở tại main.** [CI](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46629736663) | Đối chiếu test với baseline, sửa theo nguyên nhân và xác nhận CI push mới. [QA](QA.md) |
| 02/12/2026 | Playwright từ chối Ubuntu 26.04 ở bước cài Chromium trong CI #1533 | Smoke CI lượt đầu bị bỏ qua. **Đã khắc phục trên nhánh PR.** [Lượt lỗi](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46822992183) | Ghim runner frontend Ubuntu 24.04. Job frontend đã chạy qua cài Chromium và smoke. [Lượt qua](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46823526173) |
| 02/12/2026 | Tương phản giao diện tối kém ở nút chung và tiêu đề Tài chính | Phát hiện trong kiểm thử giao diện PR. **Đã sửa và kiểm thử trên nhánh PR.** | Token theme và hai test hồi quy. [Nhật ký phiên](https://github.com/LQVCohan/cohan-restaurant-app/blob/01a167518ee5660860440705a945b05167dc9264/.trellis/workspace/codex/2026-12-02-manager-ui-foundation.md) |

Lịch sử sự cố runtime production và tác động người dùng chưa được xác minh từ nguồn giám sát tại mốc chốt. Khi ghi sự cố runtime, bổ sung thời điểm phát hiện và phục hồi, môi trường, phạm vi ảnh hưởng, bằng chứng, nguyên nhân đã xác nhận và đầu việc theo dõi. [Runbook vận hành](../OPERATIONS_GUIDE.md)
