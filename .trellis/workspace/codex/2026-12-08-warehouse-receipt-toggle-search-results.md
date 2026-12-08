# 08/12/2026 · Chọn nhóm kết quả trong phiếu nhập kho

Bắt đầu từ `main@80c9deb5b`. [Hồ sơ công việc](../../tasks/12-08-warehouse-receipt-toggle-search-results/prd.md)

- Khi tìm theo tên, nút Chọn kết quả hoặc Bỏ chọn kết quả xuất hiện cạnh số dòng đang hiện. Thao tác chỉ ảnh hưởng các dòng khớp.
- Khi bỏ bộ lọc, thanh đầu phiếu có lại nút chọn cả nhóm. Nút nhập vẫn áp dụng cho tất cả dòng đã chọn. Dữ liệu, lựa chọn và lỗi ở ngoài kết quả được giữ.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation và 32 bài Vitest của kho đều qua.
- Chromium ở 320 × 640 px xác nhận nút có vùng chạm tối thiểu 44 px. Bỏ chọn hai mục trong kết quả để lại hai dòng đang ẩn vẫn được chọn. Chọn lại đưa tổng trở về bốn. Tìm không ra dòng nào thì nút chọn kết quả được ẩn.
- Ca lưu tiếp theo chỉ gửi Dầu ăn sau khi chọn đúng dòng. Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.
- 15 ca Chromium qua ở lượt đầu. Hai ca còn lại qua khi chạy lại với phép đo kích thước làm tròn đến 0,01 px, xử lý sai số nhỏ hơn 0,00002 px ở vùng chạm 44 px.

[Thao tác chọn kết quả](../../../src/components/Dashboard_Manager/Storage/components/ingredients/QuickStockModal.jsx#L264-L272) · [Ca kiểm thử 320 px](../../../tests/e2e/p1/manager-inventory-count.spec.js#L815-L875)
