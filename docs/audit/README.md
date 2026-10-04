# Audit chức năng student — đầu vào thiết kế mobile

**Đối chiếu:** 04/10/2026, frontend commit `4734f8a`. **Đối tượng:** khách truy cập và tài khoản User (student).

Tài liệu ghi lại những gì người học **thực sự có thể thấy và thao tác trên EWebsite hiện tại**. Mục đích là cung cấp thông tin nghiệp vụ cho thiết kế mobile: màn hình nào cần có, dữ liệu nào xuất hiện, hành động dẫn đi đâu, và những trạng thái nào phải được thể hiện. Đây không phải đặc tả bố cục mobile hoặc cam kết về tính năng chỉ có trong backend.

## Cách đọc

1. [Bản đồ màn hình student](./student-screens.md): tra màn hình, trường dữ liệu, hành động, điều kiện và trạng thái.
2. [Flow nghiệp vụ student](./student-flows.md): theo dõi hành trình và các nhánh thành công, bị chặn, lỗi, quay lại.

Route trong hai tài liệu bỏ tiền tố locale; web thực tế dùng `/vi` hoặc `/en`. `:id`, `:attemptId` là tham số. Route cần đăng nhập chuyển khách tới `/login?returnUrl=…`; đăng nhập thành công quay lại URL hợp lệ. Cơ chế URL này là hành vi web, không áp đặt cách điều hướng cho app mobile.

## Phạm vi và quy ước

| Bao gồm                                                                                     | Ngoài phạm vi                                                                                   |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Trang công khai student có thể đi qua; đăng ký, đăng nhập, Google OAuth, khôi phục truy cập | `/system-admin/*`, `/instructor-panel/*` và thao tác sau khi đã chuyển sang vai trò Instructor  |
| Khám phá, tìm kiếm, mua, học, thi, chứng chỉ, hồ sơ, bình luận, thông báo, trợ giúp         | `/typography` là trang preview của developer; API chưa được nối với màn hình student            |
| Giấy tờ và **nộp đơn trở thành instructor khi tài khoản vẫn là student**                    | Nội dung tiếp thị hoặc FAQ nói về khả năng tương lai không được tính là chức năng đang vận hành |

- **Dữ liệu động:** giá, quyền sở hữu, tiến độ, đơn hàng, kết quả, thông báo… đến từ API. Chỉ mô tả trường được UI dùng, không lấy mọi trường của response làm yêu cầu hiển thị.
- **Dữ liệu tĩnh:** banner, ví dụ, lợi ích, FAQ và ảnh minh họa được viết sẵn trong frontend. Chúng có thể cần thiết kế nội dung nhưng không phải dữ liệu tài khoản.
- **Điều kiện UI:** việc có CTA không bảo đảm backend chấp nhận hành động. Khi UI và backend có thể lệch nhau, tài liệu ghi rõ giới hạn thay vì tự đặt chính sách mới.
- **Trạng thái:** skeleton/đang tải, trống, lỗi/thử lại, đang gửi, thành công, hết hạn, không có quyền và dữ liệu thiếu là các biến thể của màn hình cần tính đến.

## Hành trình chính

```text
Khách → Trang chủ / tìm kiếm / khóa học / đề thi / trợ giúp
      → Đăng ký → email kích hoạt → Đăng nhập (hoặc Google / quên mật khẩu)
Student → Chọn nội dung → Giỏ hàng → Voucher → Đơn hàng → QR chuyển khoản
        → Đơn Paid → Khóa học / đề thi đã sở hữu
        → Học và cập nhật tiến độ → Đề thi gắn khóa sau 100% tiến độ
        → Làm bài → Kết quả / lịch sử → Chứng chỉ (khi được cấp)
        → Hồ sơ / thông báo / bình luận / giấy tờ / đơn trở thành instructor
```

## Điểm cần chú ý khi thiết kế

| Chủ đề                | Hành vi hiện tại                                                                                                                                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tìm kiếm              | Header có tìm kiếm toàn cục **đang hoạt động** cho khóa học và đề thi. Các danh mục và bộ sưu tập cá nhân còn có tìm kiếm riêng với phạm vi khác nhau.                                                     |
| Trang chủ và trợ giúp | Nhiều khối trang chủ là nội dung tĩnh. FAQ cũng là nội dung biên tập, có bài nói “planned” dù một số giao diện tương ứng đã hoạt động; hãy đối chiếu flow thực tế.                                         |
| Mua nội dung          | Giỏ dùng voucher, tạo đơn và QR/chuyển khoản. Không có luồng thanh toán thẻ; nút tạo đơn bị khóa khi tổng tiền được chọn bằng 0.                                                                           |
| Đề thi gắn khóa học   | Chi tiết khóa học đã sở hữu có nút làm đề gắn khóa chỉ khi tiến độ học đạt 100%. UI danh mục/chi tiết đề vẫn có thể hiện CTA mua khi chưa sở hữu; không suy ra chắc chắn rằng backend cho mua lẻ loại này. |
| Chứng chỉ             | Student có `/profile/certificates`: xem danh sách chứng chỉ khóa học và mở PDF trong dialog có xác thực. Kết quả thi cũng hiện mã chứng chỉ nếu backend trả về; không có nút tải PDF trực tiếp ở màn này.  |
| Chat                  | Ảnh minh họa và mã loại thông báo chat không tạo thành màn chat student trong router hiện tại.                                                                                                             |
| Đơn instructor        | Student có thể chuẩn bị hồ sơ, giấy tờ và nộp đơn. Giao diện quản lý của Instructor sau khi được cấp quyền không nằm trong audit.                                                                          |

## Nguồn và giới hạn kiểm chứng

Đối chiếu [route config](../../src/app/router/route-config.tsx), các page/component trong `src/features`, [UserLayout](../../src/app/layouts/user-layout/user-layout.tsx), widget tìm kiếm và thông báo, contract trong `src/entities` và các tài liệu kỹ thuật liên quan. Code frontend là nguồn sự thật cho **khả năng nhìn thấy/thao tác**; API contract dùng để giải thích dữ liệu và trạng thái. Audit không kiểm thử với tài khoản hay dữ liệu production và không xác nhận trải nghiệm của một app mobile riêng.
