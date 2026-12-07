# 07/12/2026 · Thử lại phần chưa lưu của phiếu nhập kho

Bắt đầu từ `main@06c5b5eb9`. [Hồ sơ công việc](../../tasks/12-07-warehouse-stock-receipt-retry/prd.md)

- Tổng quan chuẩn bị dữ liệu của toàn bộ phiếu trước khi gửi yêu cầu. Sau khi có kết quả, các dòng được máy chủ xác nhận thành công được bỏ khỏi bản nháp đang mở. Số lượng, giá và thông tin chung của các dòng còn lại được giữ lại.
- Kết quả lưu một phần hoặc lỗi gửi phiếu xuất hiện cạnh nút nhập. Lỗi tải lại Tổng quan kho không biến thao tác nhập đã được xác nhận thành lỗi.
- Số liệu được kiểm tra bằng GraphQL giả lập. Yêu cầu bị mất phản hồi sau khi máy chủ có thể đã ghi vẫn cần đối chiếu. Thiết bị thật và production chưa được xác minh.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 31 bài Vitest của module kho đều qua.
- Trong Chromium ở 320 × 640 px, yêu cầu nhập dầu ăn thành công, yêu cầu nhập gạo bị từ chối. Hộp thoại báo kết quả cạnh nút nhập và giữ số lượng, giá lô, nhà cung cấp. Lượt thử lại chỉ gửi gạo. Dầu ăn được gửi đúng một lần. Cả 15 bài P1 Chromium đều qua.

[Xử lý kết quả nhập kho](../../../src/components/Dashboard_Manager/Storage/StorageManagement.jsx#L648-L713) · [Cập nhật bản nháp](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.jsx#L426-L474) · [Ca kiểm thử Chromium](../../../tests/e2e/p1/manager-inventory-count.spec.js#L727-L771)
