# Nhật ký giao diện quản trị, 02/12/2026

## Điểm tiếp nối

- Tiếp tục [PR nháp #1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533) từ hai commit `ef04fdad` và `e2d32d92` trên nhánh `agent/manager-ui-foundation-v2`.
- Tích hợp `main` tại `ceebf2c91` trên nhánh kiểm tra riêng. Mốc này bao gồm các cập nhật Dashboard, Đơn hàng và Quản lý bàn ngày 20/11–01/12. Git không báo xung đột.
- Trellis lưu phạm vi, luồng dữ liệu và tiêu chí tại [task 12-02-manager-foundation-validation](../../tasks/12-02-manager-foundation-validation/prd.md).

## Thay đổi

- `src/styles/ManagerUiFoundationV2.css` dùng màu nền và màu chữ từ bảng màu quản trị cho biểu mẫu, bảng và nút chính. Thêm outline khi dùng bàn phím. Mẫu nút chính ở chế độ tối tăng tương phản tối thiểu từ 1,97:1 lên 7,29:1 giữa hai đầu gradient. Mẫu chế độ sáng đạt 5,70:1.
- `src/components/Dashboard_Manager/Finance/FinanceDashboardPolishPriority.scss` điều chỉnh nền tiêu đề, bộ lọc và các thẻ ở chế độ tối. Trình duyệt cho thấy CSS quản trị đã áp chữ sáng lên nền sáng cũ của trang Tài chính. Trang này tiếp tục dùng `useFinance` và truy vấn `GetFinanceDashboard`.
- `tests/e2e/smoke/manager-ui-foundation.spec.js` đo tương phản của nút chính và tiêu đề Tài chính, kiểm tra focus khi nhấn Tab và chiều cao ô nhập ở viewport 390×844 px.

## Kiểm thử

- Lint, quét dấu xung đột và GraphQL đã qua. Trình kiểm tra xác nhận schema và resolver tương thích, đồng thời xác thực 741 thao tác tĩnh. Công cụ bỏ qua các mẫu GraphQL động theo cấu hình hiện có.
- Vitest chọn lọc đã qua 63/63 test ở 11 tệp. Bộ component rộng trên nhánh có 1.129 test qua, 11 bỏ qua và 16 lỗi ở 9 tệp. Cả 16 lỗi này tái hiện trên `main@ceebf2c91` với cùng phiên bản Node và dependencies. Các nhóm bị ảnh hưởng gồm Backup, POS, Menu, Đơn hàng, Lịch tự động, Combo, xác nhận đặt chỗ và giỏ hàng.
- Trình duyệt dùng tài khoản giả lập và các phản hồi GraphQL mock. Việc kiểm tra tập trung vào giao diện, trạng thái ban đầu và khả năng đọc. Không chạy bộ backend đầy đủ hoặc kiểm thử trên nhà hàng thật.
- Build production cuối đã qua. Vite ghi cảnh báo kích thước chunk và Sass ghi cảnh báo deprecation của các import hiện có.
- Chromium trên build production đã qua 36 lượt mở trang với dữ liệu mock. Kiểm tra Dashboard, Đơn hàng, Nhân sự, Lịch, Tài chính và Quản lý bàn ở 1440×900, 390×844 và 430×932 px, với giao diện sáng và tối. Đã xem lại ảnh chụp desktop sáng và mobile tối, đồng thời xác nhận Đơn hàng hiển thị sau khi nhận phản hồi mock.
- Playwright trên build production đã qua 5 test gồm Menu, Lương và hai test hồi quy trên. Hai test hồi quy cũng qua khi chạy lại riêng trên bản cuối.

## Lệnh kiểm tra

- `npm run lint`, `npm run check:conflicts`, `npm run check:graphql`, `npm run build` và `git diff --check`.
- `npm run test:component -- --maxWorkers=2` trên nhánh kiểm tra. Chạy lại 9 tệp test lỗi bằng Vitest trong worktree tách riêng tại `main@ceebf2c91`, rồi đối chiếu tên từng test lỗi.
- `playwright test manager-ui-foundation.spec.js manager-menu-metadata.spec.js manager-payroll.spec.js --workers=1` với Chromium của môi trường Cloud và Vite preview trỏ vào bản build production. Ma trận 36 lượt mở trang sử dụng Chromium và lớp mock có sẵn trong `tests/e2e/smoke/graphqlMocks.js`.

## Kiểm tra trên GitHub

- Các cập nhật thuộc nhánh của [PR nháp #1533](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533). GitHub Actions lưu kết quả của từng lần chạy tại [tab Checks](https://github.com/LQVCohan/cohan-restaurant-app/pull/1533/checks).
- [CI đầu tiên](https://github.com/LQVCohan/cohan-restaurant-app/actions/runs/46822992183) đã qua backend, lint, unit test, RBAC, component test cho mã thay đổi và build frontend. Bước cài Chromium dừng vì phiên bản Playwright trong lockfile chưa hỗ trợ Ubuntu 26.04 trên `ubuntu-latest`. Smoke test bị bỏ qua ở lượt đó.
- Ghim runner của job frontend trong `.github/workflows/ci.yml` vào `ubuntu-24.04`, phiên bản có trong danh sách hệ điều hành hỗ trợ của Playwright đã cài. Job backend tiếp tục dùng cấu hình hiện có. Kết quả chạy lại nằm ở tab Checks của PR.
