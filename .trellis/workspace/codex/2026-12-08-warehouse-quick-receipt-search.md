# 08/12/2026 · Tìm mặt hàng trong phiếu Nhập kho nhanh

Bắt đầu từ `main@e9841f34b`. [Hồ sơ công việc](../../tasks/12-08-warehouse-quick-receipt-search/prd.md)

- Phiếu có từ bốn dòng hiện ô tìm theo tên. Tìm bằng tiếng Việt có dấu hoặc không dấu. Số kết quả hiển thị kèm phạm vi của nút nhập.
- Dòng bị ẩn giữ nguyên bản nháp, lựa chọn và trạng thái kiểm tra ngày. Khi lưu gặp lỗi ở dòng bị ẩn, phiếu hiện toàn bộ danh sách và đưa tiêu điểm đến đúng ô.
- Enter chuyển giữa các ô trong kết quả tìm kiếm. Khi đang tìm, người dùng bấm nút nhập để gửi toàn bộ dòng đã chọn trong phiếu.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation và 32 bài Vitest của kho đều qua.
- Chromium ở 320 × 640 px xác nhận “dau an” hiện Dầu ăn và giữ số lượng, giá đã điền. Enter trong bộ lọc chưa gửi phiếu. Nút nhập hiện lại dòng Gạo tám còn lỗi và trả tiêu điểm đúng ô. Sau khi chỉ chọn Dầu ăn, yêu cầu gửi đúng một dòng.
- Cả 17 bài P1 Chromium đều qua. GraphQL được giả lập trong trình duyệt. Thiết bị thật và production chưa được xác minh.

[Ô tìm và kết quả](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.jsx#L634-L678) · [Ca Chromium ở 320 px](../../../tests/e2e/p1/manager-inventory-count.spec.js#L814-L855)
