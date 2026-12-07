# 07/12/2026 · Điều hướng kho trên điện thoại

Bắt đầu từ `main@0143f4d89`. [Hồ sơ công việc](../../tasks/12-07-warehouse-mobile-tabs/prd.md)

- Ở 320 px, thanh điều hướng cũ giữ chiều cao 520 px và các tab trải rộng hơn màn hình. Mở rồi đóng cảnh báo có thể đẩy tab khỏi vị trí chạm trước khi trình duyệt kích hoạt nút.
- Thanh kho xếp bốn tab thành hai cột trên điện thoại, theo đúng thứ tự trong trang. Danh sách cảnh báo mở bên dưới nút cảnh báo, phía sau các tab.
- Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.

## Kiểm chứng

- Build production, lint, kiểm tra xung đột, schema GraphQL, 741 operation tĩnh và 31 bài Vitest của module kho đều qua.
- Ở 320 × 640 px, bốn tab nằm trong chiều rộng màn hình và mỗi vùng chạm cao tối thiểu 44 px. Một lần chạm Kiểm kê khi danh sách cảnh báo mở đã chọn tab, đóng danh sách và gửi truy vấn tồn kho của Kiểm kê. Cả 14 bài P1 Chromium đều qua.

[Bố cục thanh kho](../../../src/components/Dashboard_Manager/Storage/StorageManagement.scss#L460-L478) · [Bố cục các tab](../../../src/components/Dashboard_Manager/Storage/layout/Tabs/Tabs.scss#L424-L441) · [Ca kiểm thử Chromium](../../../tests/e2e/p1/manager-inventory-count.spec.js#L479-L525)
