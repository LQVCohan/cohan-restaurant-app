# 07/12/2026 · Chỉ số Sắp hết và Hết hàng

Bắt đầu từ `main@2b4299a7f`. [Hồ sơ công việc](../../tasks/12-07-warehouse-shortage-counts/prd.md)

- Sắp hết đếm nguyên liệu còn tồn khả dụng trên 0 và ở mức cảnh báo. Hết hàng đếm nguyên liệu có tồn khả dụng bằng hoặc dưới 0. Danh sách cần bổ sung gồm cả hai nhóm.
- Ô tìm theo tên hoặc mã phía dưới lọc danh sách nguyên liệu của tab. Phần tổng quan và danh sách bổ sung dùng truy vấn riêng theo phạm vi đang xem.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 17 bài Vitest theo phạm vi kho đều qua.
- Cả 12 bài P1 Chromium đều qua. Ở 320 px, hai nhóm có một nguyên liệu mỗi nhóm, cảnh báo có hai. Tìm theo mã chỉ lọc danh sách. Sau khi nhập bổ sung, số hết hàng về 0 và số sắp hết giữ ở 1.
- Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.
