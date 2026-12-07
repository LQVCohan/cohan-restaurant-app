# 07/12/2026 · Phạm vi số liệu Tổng quan kho

Bắt đầu từ `main@085659744`. [Hồ sơ công việc](../../tasks/12-07-warehouse-overview-scope/prd.md)

- Màn hình lấy tối đa 201 nguyên liệu theo tên. Nếu có dòng thứ 201, thẻ đầu ghi “Nguyên liệu đã tải” và vùng chỉ số nêu rõ số tồn và cảnh báo tính trên 200 dòng đầu. Chỉ 200 mã được gửi đi để lấy tồn kho.
- Khi chưa có số liệu nguyên liệu, thẻ hiện dấu gạch ngang. Nếu 200 dòng được kiểm tra đều đủ tồn, thông báo nêu đúng phạm vi đã kiểm tra.
- Sau thao tác thay đổi danh mục nguyên liệu, truy vấn tổng quan tải lại cùng danh sách để cập nhật khi số nguyên liệu đi qua mốc 200.
- Phạm vi tính được giữ ở 200 nguyên liệu. Chromium dùng GraphQL giả lập. Thiết bị thật và production chưa được xác minh.

## Kiểm chứng

- 31 bài Vitest qua, gồm trường hợp đúng 200 dòng và trường hợp có dòng thứ 201. Lint, kiểm tra xung đột, schema GraphQL và 741 operation tĩnh đều qua.
- Build production đã qua. Kiểm tra ở 320 × 640 px xác nhận chú thích và thông báo vừa khung. Chuyển một nguyên liệu vào thùng rác trả danh sách về 200 dòng, bỏ chú thích giới hạn và cập nhật cảnh báo cho nguyên liệu vừa vào phạm vi.
- Lượt P1 đầu có một bài hết thời gian chờ vì thao tác chạm khi danh sách cảnh báo đang mở đóng danh sách nhưng chưa chọn tab Kiểm kê. Bài kiểm thử đóng danh sách trước và xác nhận tab được chọn rồi mới kiểm tra yêu cầu mạng.
- Lượt chạy lại qua đủ 14 bài P1 Chromium.
