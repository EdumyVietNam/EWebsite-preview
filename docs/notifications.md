# Thông báo trên web

Ba layout User, Instructor và Admin cùng dùng `NotificationBell` ở
`src/widgets/notifications/notification-bell.tsx`. Chuông chỉ hiện khi phiên
đã xác thực. Số chưa đọc lấy từ `GET /api/v2/UserNotification/unread-count`;
menu phân trang lấy từ `POST /api/v2/UserNotification/Pagination`. Khi chọn
một mục, web gọi `PUT /api/v2/UserNotification/read` và mở đường dẫn nội bộ
do backend cung cấp. Nút **Đánh dấu tất cả đã đọc** gọi
`PUT /api/v2/UserNotification/read-all` để cập nhật mọi thông báo chưa đọc
của tài khoản, kể cả các trang chưa tải. Hộp vẫn mở sau thao tác; số chưa đọc
và danh sách được tải lại. Khi lỗi, người dùng có thể thử lại bằng cùng nút.

## Khi nào người dùng nhận thông báo

| Người nhận                 | Sự kiện tạo thông báo                                                                    | Loại thông báo                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Người mua                  | Webhook SePay hợp lệ xác nhận đã nhận đúng số tiền và đơn chuyển sang `Paid`.            | `PAYMENT_SUCCESS`                                                    |
| Giảng viên tạo khóa học    | Một khóa học của họ nằm trong đơn vừa được thanh toán; mỗi khóa học có một thông báo.    | `COURSE_ENROLLED`                                                    |
| Giảng viên tạo đề thi      | Một đề thi của họ nằm trong đơn vừa được thanh toán; mỗi đề thi có một thông báo.        | `EXAM_ENROLLED`                                                      |
| Giảng viên trong hội thoại | Học viên gửi một tin nhắn mới trong hội thoại với giảng viên.                            | `CHAT_MESSAGE_RECEIVED`                                              |
| Tác giả bình luận gốc      | Người khác trả lời trực tiếp bình luận của họ trong khóa học hoặc đề thi.                | `COMMENT_REPLY`                                                      |
| Người nộp đơn giảng viên   | Admin duyệt hoặc từ chối đơn đăng ký đang chờ của người dùng hợp lệ.                     | `INSTRUCTOR_APPLICATION_APPROVED`, `INSTRUCTOR_APPLICATION_REJECTED` |
| Giảng viên tạo khóa học    | Admin duyệt xuất bản khóa học đang chờ và đủ điều kiện, hoặc từ chối xuất bản kèm lý do. | `INSTRUCTOR_COURSE_APPROVED`, `INSTRUCTOR_COURSE_REJECTED`           |
| Giảng viên tạo đề thi      | Admin duyệt xuất bản đề thi đang chờ và đủ điều kiện, hoặc từ chối xuất bản kèm lý do.   | `INSTRUCTOR_EXAM_APPROVED`, `INSTRUCTOR_EXAM_REJECTED`               |

Việc tạo đơn, chờ thanh toán, thanh toán thất bại hoặc webhook lặp lại không
tạo thêm thông báo thanh toán. Thông báo tin nhắn chỉ gửi khi **học viên gửi
cho giảng viên**; tin nhắn giảng viên gửi lại không tạo loại thông báo này.
Bình luận gốc, tự trả lời và trả lời một bình luận đã là reply không tạo
`COMMENT_REPLY`. Theo backend hiện tại, reply bình luận khóa học chỉ được
chấp nhận khi khóa học ở trạng thái `Archived`; reply bình luận đề thi chỉ
được chấp nhận khi đề thi ở trạng thái `Published`.

Backend ghi yêu cầu gửi vào outbox khi nghiệp vụ thành công. System Module
chỉ lưu và gửi notification khi mã loại tương ứng trong
`CAT_NotificationTypes` đang `Active`; loại thiếu hoặc không hoạt động sẽ
được thử lại từ outbox và chưa xuất hiện trên chuông. Thông báo đã lưu vẫn
có thể đọc sau khi người nhận kết nối lại.

Client kết nối `{VITE_SYSTEM_API_BASE_URL}/hubs/notification` bằng JWT trong
auth store và nghe `NotificationReceived`. Sự kiện làm mới cache danh sách
và số chưa đọc. Kết nối tự phục hồi; sau khi nối lại, cache được làm mới để
nhận những thông báo được lưu khi web tạm mất kết nối. FE hiện cập nhật
chuông và danh sách, không mở toast riêng khi nhận sự kiện.

Backend trả `typeCode`, `content` và `templateData` (chuỗi JSON). Web dùng
`typeCode` cùng dữ liệu trong `templateData` để hiển thị tiếng Việt hoặc
tiếng Anh cho các nghiệp vụ đang phát thông báo. Thông báo cũ không có
`templateData` hiển thị `content` từ backend. Đường dẫn chỉ được mở khi bắt
đầu bằng một dấu `/`, không nhận URL bên ngoài.

Các sự kiện nghiệp vụ, hàng đợi gửi lại và endpoint seed danh mục được mô tả
trong `SystemManagementModule/docs/techs/NotificationSignalR.md` ở backend.
