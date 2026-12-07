# 07/12/2026 · Nhập kho khi mất phản hồi

Bắt đầu từ `main@0b3a4d7e2`. [Hồ sơ công việc](../../tasks/12-07-warehouse-receipt-idempotency/prd.md)

- Phiếu mở từ cảnh báo kho giữ mã của từng dòng qua các lần thử lại trong cùng hộp thoại. Phiếu kiểm tra phạm vi nhà hàng và kho trước khi gửi.
- Máy chủ dùng ID duy nhất có sẵn của giao dịch kho, ghi dấu vân tay dữ liệu cùng lần cộng tồn trong một giao dịch MongoDB. Gửi lại cùng nội dung trả số tồn hiện tại. Dùng lại mã với nội dung khác báo lỗi đối chiếu.
- GraphQL nhận mã tùy chọn cho các màn hình đã dùng thao tác nhập kho. Khi triển khai hai ứng dụng riêng, cần cập nhật schema backend trước frontend. Mã chỉ được giữ trong phiếu đang mở.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh, 31 bài Vitest frontend và 17 bài resolver backend đều qua.
- Replica set MongoDB 7.0.14 cục bộ nhận sáu yêu cầu cùng mã, tạo một giao dịch và cộng tồn 5 đơn vị một lần. Nội dung thay đổi bị từ chối. Mã mới tạo được giao dịch tiếp theo. Bộ kiểm tra cục bộ tắt tạo chỉ mục tự động và tạo chỉ mục tồn kho với bộ lọc kiểu ObjectId vì MongoDB 7.0 không chấp nhận `$ne: null` trong khai báo chỉ mục partial có sẵn.
- Chromium 320 × 640 px giả lập máy chủ lưu rồi mất kết nối. Hộp thoại giữ số lượng, gửi lại cùng payload và cập nhật cảnh báo sau khi nhận xác nhận. Cả 16 bài P1 Chromium đều qua. Production và thiết bị thật chưa được xác minh.

[Giao dịch backend](../../../cohan-restaurant-backend/graphql/resolvers/inventory/stock.mutation.js#L14-L124) · [Mã phiếu phía giao diện](../../../src/components/Dashboard_Manager/Storage/StorageManagement.jsx#L653-L735) · [Kiểm thử mất phản hồi](../../../tests/e2e/p1/manager-inventory-count.spec.js#L779-L805)
