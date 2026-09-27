# Thông báo trên web

Ba layout User, Instructor và Admin cùng dùng `NotificationBell` ở
`src/widgets/notifications/notification-bell.tsx`. Chuông chỉ hiện khi phiên
đã xác thực. Số chưa đọc lấy từ `GET /api/v2/UserNotification/unread-count`;
menu phân trang lấy từ `POST /api/v2/UserNotification/Pagination`. Khi chọn
một mục, web gọi `PUT /api/v2/UserNotification/read` và mở đường dẫn nội bộ
do backend cung cấp.

Client kết nối `{VITE_SYSTEM_API_BASE_URL}/hubs/notification` bằng JWT trong
auth store và nghe `NotificationReceived`. Sự kiện làm mới cache danh sách
và số chưa đọc. Kết nối tự phục hồi; sau khi nối lại, cache được làm mới để
nhận những thông báo được lưu khi web tạm mất kết nối.

Backend trả `typeCode`, `content` và `templateData` (chuỗi JSON). Web dùng
`typeCode` cùng dữ liệu trong `templateData` để hiển thị tiếng Việt hoặc
tiếng Anh cho các nghiệp vụ đang phát thông báo. Thông báo cũ không có
`templateData` hiển thị `content` từ backend. Đường dẫn chỉ được mở khi bắt
đầu bằng một dấu `/`, không nhận URL bên ngoài.

Các sự kiện nghiệp vụ, hàng đợi gửi lại và endpoint seed danh mục được mô tả
trong `SystemManagementModule/docs/techs/NotificationSignalR.md` ở backend.
