# Nhật ký bảo mật

Mốc 02/12/2026. Các mục dưới đây phản ánh mã, test hoặc issue công khai. Phạm vi kích hoạt và hiệu lực của từng kiểm soát trên môi trường triển khai cần kết quả xác minh tại môi trường đó.

| Mốc / hạng mục | Bằng chứng | Trạng thái |
| --- | --- | --- |
| Phân quyền theo vai trò và phạm vi | [Modules Guide](../MODULES_GUIDE.md) · [Guard theo thương hiệu](../../.trellis/tasks/restaurant-brand-membership-guards/prd.md) | Kiểm soát có mã và hồ sơ tương ứng trong repo. |
| Audit hành động RBAC | [Model AuditLog](../../cohan-restaurant-backend/models/audit-log.model.js) · [Test resolver](../../cohan-restaurant-backend/tests/resolvers/rbac-audit-log.test.js) | Nhật ký ứng dụng có mô hình và kiểm thử trong repo. |
| Phiên đăng nhập và bảo vệ GraphQL | [Mã token](../../cohan-restaurant-backend/src/security/authTokens.js) · [Kiểm thử giới hạn GraphQL](../../cohan-restaurant-backend/tests/security/graphql-limits.test.js) | Kiểm soát được mô tả qua mã và test. Lượt cập nhật nhật ký chưa thực hiện đánh giá bảo mật độc lập. |
| 01/12 · Tra cứu đơn từ bàn | [Trellis](../../.trellis/tasks/12-01-manager-table-active-orders/prd.md) | Đã vào main. Kiểm tra quyền và phạm vi chi nhánh/bàn ở luồng tra cứu. |
| OTP đổi email và số điện thoại | [Issue #973](https://github.com/LQVCohan/cohan-restaurant-app/issues/973) | Việc mở. Cần bằng chứng nghiệm thu tính năng. |
| Giám sát và cảnh báo bảo mật | [Operations Guide](../OPERATIONS_GUIDE.md) | Chưa đối chiếu dashboard cảnh báo, lịch sử sự cố hoặc báo cáo quét phụ thuộc tại môi trường đích. |

Dữ liệu audit nghiệp vụ nằm trong hệ thống đang chạy. Các bản ghi nhạy cảm, chi tiết lỗ hổng chưa khắc phục, bí mật và dữ liệu tài khoản được lưu trong kênh kiểm soát truy cập của dự án.
