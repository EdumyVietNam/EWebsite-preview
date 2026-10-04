# Audit chức năng student — đầu vào thiết kế mobile

**Ngày đối chiếu:** 03/10/2026 · **Frontend commit:** `07ae43e` · **Đối tượng:** khách truy cập và tài khoản có vai trò User (student).

Đây là bản kiểm kê **hành vi hiện có** của EWebsite, để người thiết kế mobile biết người học có thể đi đâu, làm gì, gặp trạng thái nào và quay lại luồng ra sao. Tài liệu không quy định bố cục mobile, không mô tả tính năng chỉ tồn tại ở backend và không xem nội dung tiếp thị là chức năng đã vận hành.

## Đọc tài liệu

1. [Bản đồ màn hình và trạng thái](./student-screens.md): tra route, điểm vào, thao tác, dữ liệu và trạng thái cần thể hiện.
2. [Flow nghiệp vụ student](./student-flows.md): xem tuần tự các nhánh thành công, bị chặn, lỗi và quay lại.

Các đường dẫn trong tài liệu viết **không kèm locale**; website thực tế thêm `/vi` hoặc `/en`. `:id` và `:attemptId` là tham số đường dẫn. Những màn hình ghi **Cần đăng nhập** tự chuyển khách tới login với `returnUrl`, rồi quay lại sau khi đăng nhập thành công. Đây là mô tả web hiện tại, không mặc định là cơ chế điều hướng của ứng dụng mobile.

## Ranh giới audit

| Bao gồm | Không bao gồm |
| --- | --- |
| Trang công khai mà student đi qua; đăng ký, kích hoạt, đăng nhập, khôi phục mật khẩu | `/system-admin/*`, `/instructor-panel/*`, thao tác của Admin/Maintainer/Instructor |
| Tìm khóa học/đề thi, giỏ hàng, thanh toán, học, làm bài, bình luận, thông báo, hồ sơ | Trang `/typography` dùng để xem thử component; 404 chỉ là trạng thái điều hướng chung |
| Tải giấy tờ và gửi/theo dõi đơn xin trở thành instructor **khi tài khoản vẫn là student** | Quy trình làm việc sau khi được cấp vai trò Instructor |

Tài liệu lấy route và guard từ [route config](../../src/app/router/route-config.tsx), hành vi từ page/component/hook trong `src/features`, thanh điều hướng từ [UserLayout](../../src/app/layouts/user-layout/user-layout.tsx), và đối chiếu contract với `src/entities` cùng tài liệu hiện có trong `docs/`. Khi UI và nội dung giới thiệu không khớp, tài liệu ghi rõ giới hạn của UI. Chưa thực hiện kiểm thử với dữ liệu production hoặc xác nhận trải nghiệm trên một ứng dụng mobile riêng.

## Hành trình tổng quát

```text
Khách → Trang chủ / Khóa học / Đề thi / Trợ giúp
      → Đăng ký → Kiểm tra email → Kích hoạt → Đăng nhập
      ↘ Đăng nhập Google / Quên mật khẩu

Student → Chọn khóa học hoặc đề thi → Giỏ hàng → Tạo đơn → QR chuyển khoản
        → Thanh toán thành công → Khóa học của tôi / Đề thi của tôi
        → Học và đánh dấu hoàn thành phần học / Làm bài và xem kết quả
        → Hồ sơ, lịch sử đơn, thông báo, bình luận
        → (tùy chọn) Hồ sơ cá nhân + giấy tờ → Đơn xin làm instructor
```

## Quy ước bàn giao cho designer

- **Có UI:** người dùng thực sự có thể thấy hoặc thao tác trong frontend, dù API còn có thể từ chối theo quyền và trạng thái dữ liệu.
- **Nội dung tĩnh:** banner, thống kê, ví dụ hoặc bài trợ giúp được viết sẵn trong frontend; không coi là dữ liệu tài khoản.
- **Chưa hoạt động:** control bị vô hiệu hóa, chỉ là chữ/ảnh, hoặc API chưa được nối vào một màn hình student.
- Các trạng thái **đang tải, trống, lỗi/thử lại, đang gửi, thành công, hết hạn, không có quyền** là một phần của flow. [Bản đồ màn hình](./student-screens.md) ghi chúng theo từng cụm để thiết kế đủ trạng thái.
- `docs/audit` ghi nhận hiện trạng, không tự bổ sung chính sách mới (ví dụ hoàn tiền, cấp chứng chỉ, chat hoặc thanh toán bằng phương thức khác).

## Những điểm cần đọc kỹ trước khi vẽ mobile

| Điểm | Hiện trạng có thể kiểm chứng |
| --- | --- |
| Tìm kiếm | Ô search ở header bị disabled; tìm khóa học, đề thi, khóa học/đề thi của tôi và FAQ hoạt động trong trang tương ứng. |
| Trang chủ | Carousel, đánh giá, hình minh họa chat, các số liệu và nhiều khối giới thiệu là nội dung tĩnh. CTA chính đi tới đăng ký; không có màn hình chat student trong router. |
| Trợ giúp | Có nhãn “available/planned” trên từng bài FAQ. Nhãn của bài FAQ không phải kiểm chứng rằng toàn bộ nghiệp vụ tương ứng đã hoặc chưa được làm; cần tra [flow](./student-flows.md). Liên hệ hỗ trợ mở ứng dụng email qua `mailto:`. |
| Thanh toán | UI dùng đơn hàng và QR/chuyển khoản ngân hàng; không có màn hình thẻ hay cổng thanh toán khác. Nút tạo đơn bị khóa khi tổng tiền được chọn bằng 0. |
| Chứng chỉ | Màn hình kết quả có thể hiển thị **mã chứng chỉ** nếu backend trả về; không có màn hình tải chứng chỉ riêng cho student trong router. |
| Hồ sơ instructor | Student thấy tiến độ hồ sơ và giấy tờ; nút nộp chỉ xét tình trạng đơn đã có và giới hạn số đơn ở UI. Việc đủ hồ sơ/giấy tờ còn do backend quyết định khi gửi. |
| Bình luận | Khóa học gửi bình luận không kèm điểm đánh giá; đề thi có thể cho chấm sao khi đã sở hữu và chưa có điểm đánh giá trước đó. Các thao tác ghi có thể bị backend từ chối theo trạng thái đối tượng. |
| Đề thi kèm khóa học | Thẻ danh mục ghi quyền truy cập theo khóa học nhưng vẫn render nút thêm giỏ; chi tiết cũng có CTA mua khi chưa sở hữu. Đây là UI hiện có, không đủ căn cứ để khẳng định student có thể mua lẻ loại đề này. |

## Nguồn chính

- [Route, layout và quyền](../../src/app/router/route-config.tsx), [route builder](../../src/app/router/config/route-builder.tsx), [UserLayout](../../src/app/layouts/user-layout/user-layout.tsx).
- [Tài liệu xác thực](../authentication.md), [khóa học và luồng học](../course-learning.md), [thông báo](../notifications.md), [API reference](../api-reference.md).
- Mỗi nhóm trong [bản đồ màn hình](./student-screens.md) và [flow](./student-flows.md) dẫn tiếp tới file triển khai cụ thể.
