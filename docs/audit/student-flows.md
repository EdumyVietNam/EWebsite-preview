# Flow nghiệp vụ student

Mỗi flow dưới đây mô tả **web hiện đang làm gì**, gồm điều kiện vào, nhánh chính và điểm quay lại. Route không kèm `/vi` hoặc `/en`; tra [bản đồ màn hình](./student-screens.md) để xem toàn bộ state của từng trang. API/backend có thể từ chối thao tác ngoài các điều kiện UI thể hiện; không xem việc có nút bấm là bảo đảm nghiệp vụ thành công.

## 1. Tạo tài khoản, đăng nhập và khôi phục mật khẩu

### Đăng ký bằng email

1. Từ Trang chủ, Help Center hoặc Login, khách mở `/register`; nhập họ tên, email, mật khẩu và xác nhận, ngày sinh, giới tính; có thể chọn tỉnh rồi phường, nhập địa chỉ; đánh dấu chấp nhận điều khoản.
2. Form kiểm tra dữ liệu tại chỗ. Danh mục tỉnh lỗi có nút thử lại; không thể coi tỉnh/phường là dữ liệu tự do. Gửi hợp lệ gọi đăng ký; lỗi API giữ form để sửa.
3. Thành công tới `/check-email`; người dùng mở link email `/active-account?token=…`. Trang kích hoạt hiện đang xử lý, thành công hoặc lỗi/thiếu token; lỗi có thể thử lại nếu vẫn có token.
4. Kích hoạt thành công đi `/login`, nhập email và mật khẩu để tạo phiên. Đăng ký/kích hoạt **không tự đăng nhập**.

### Đăng nhập và trở lại công việc đang làm

1. Khách mở trực tiếp route cần phiên, hoặc bấm thêm giỏ/Mua ngay trên trang công khai → `/login?returnUrl=…`.
2. Login cho nhập email/mật khẩu và hiện/ẩn mật khẩu. Sau khi xác thực, frontend tải hồ sơ hiện tại rồi quay về `returnUrl` hợp lệ; nếu không có, tài khoản User về Trang chủ.
3. Lựa chọn Google chuyển tới Google OAuth rồi `/auth/callback`; callback kiểm tra giao dịch/state, đổi mã, tải hồ sơ và quay về đích tương tự. Hủy cấp quyền, callback sai/hết hạn hoặc API lỗi hiển thị lỗi và link về login.
4. Từ avatar/menu, student đăng xuất → xóa phiên/cache và về login. Khi phiên đang được khôi phục, route bảo vệ hiện trạng thái đang kiểm tra.

### Quên mật khẩu

`/login` → `/forgot-password` nhập email → `/reset-email` hướng dẫn mở email → `/reset-password?token=…` nhập mật khẩu mới và xác nhận → `/reset-success` → login. Link thiếu token và lỗi đặt lại có đường xin link mới; không thể vào thẳng màn thành công như một flow hợp lệ.

**Nguồn:** [register](../../src/features/auth/register/hooks/use-register.ts), [login](../../src/features/auth/login/hooks/use-login.ts), [Google callback](../../src/features/auth/google/pages/google-callback.tsx), [password pages](../../src/features/auth/password/pages/forgot-password.tsx), [route guard](../../src/app/router/config/route-guards.tsx).

## 2. Tìm, xem và chọn khóa học

1. Khách/student vào `/courses` từ menu hoặc link trang chủ. Tìm từ khóa sau khi gửi tìm kiếm; có thể lọc theo loại, tag, chủ đề, khoảng giá, đổi thứ tự, chuyển trang hoặc reset bộ lọc. Danh sách có trạng thái rỗng/không khớp, tải và lỗi.
2. Mở `/courses/:id` để xem mô tả, giảng viên, giá/khuyến mãi, số bài/đề, đề cương, bình luận. Nếu chưa sở hữu: **Thêm giỏ** giữ người dùng tại trang và báo kết quả; **Mua ngay** cũng thêm vào giỏ rồi mở `/cart?focus=course:<id>`.
3. Nếu đang là khách, hai hành động mua chuyển login với đường quay lại. Sau login người dùng trở lại trang trước, rồi cần thực hiện lại hành động mua; việc bấm trước login chưa thêm món.
4. Nếu đã sở hữu, thẻ mua đổi thành tiến độ và **Học ngay**; tên bài trong đề cương có thể mở trực tiếp màn học tại đúng phần/bài.

**Nguồn:** [bộ lọc và mua](../../src/features/course/list/hooks/use-courses.ts), [chi tiết khóa học](../../src/features/course/detail/pages/course-detail.tsx), [điều kiện sở hữu](../../src/features/course/detail/hooks/use-course-detail.ts).

## 3. Tìm, xem và chọn đề thi

1. Vào `/exams`, tìm từ khóa, xóa tìm kiếm, chuyển trang; mở đề để xem thời lượng, số câu, điểm đạt, cấu trúc, tổng hợp điểm sao, bình luận và đề liên quan.
2. Đề thi độc lập hiển thị giá và CTA mua. Thẻ đề thi kèm khóa học ghi quyền truy cập theo khóa học, nhưng UI vẫn hiện nút thêm giỏ và chi tiết vẫn có CTA mua khi chưa sở hữu; backend có thể từ chối mua lẻ loại đề này. Khi chưa sở hữu, **Thêm giỏ** hoặc **Mua ngay** (thêm giỏ rồi vào `/cart?focus=exam:<id>`); nếu đã trong giỏ, chi tiết đưa về giỏ. Khách được đưa tới login trước khi thêm.
3. Khi đã sở hữu, chi tiết chuyển sang **Bắt đầu làm bài** nếu đề Active/Published và **Xem lịch sử**. Nếu không còn khả dụng cho lượt mới, chỉ hiện thông báo thay cho nút bắt đầu; lịch sử vẫn là lối xem các lượt cũ.

**Nguồn:** [danh mục](../../src/features/common/exams/pages/exams.tsx), [thẻ đề](../../src/features/common/exams/_components/exam-card.tsx), [chi tiết và điều kiện](../../src/features/common/exams/detail/hooks/use-exam-detail.ts), [sidebar](../../src/features/common/exams/detail/_components/exam-detail-sidebar.tsx).

## 4. Giỏ hàng, voucher, tạo đơn và nhận quyền truy cập

1. Student mở `/cart` từ header hoặc sau **Mua ngay**. Giỏ tách khóa học/đề thi. Vào giỏ bình thường chọn sẵn mọi món; `?focus=…` từ Mua ngay chọn sẵn riêng món vừa chọn. Có thể tick từng món, cả nhóm hoặc bỏ món.
2. Tổng tạm tính lấy từ các món đang chọn. Nhập voucher rồi **Áp dụng** để kiểm tra/ước tính giảm giá; có thể xóa voucher. Khi tập món đổi, frontend tính lại giảm giá/tổng. Voucher trống, sai hoặc chưa chọn món hiện lỗi. Nút tạo đơn không khả dụng nếu không chọn món, tổng tiền bằng 0, voucher đang tính lại/không hợp lệ, đang tạo đơn hoặc có đơn chờ thanh toán.
3. Bấm **Thanh toán** tạo đơn cho đúng các món được chọn, rồi URL có `?order=<paymentCode>` và mở dialog. Dialog cho trạng thái chờ, thời gian còn lại, QR, mã đơn, ngân hàng, số tài khoản, số tiền. Nếu ảnh QR không có/không tải được, vẫn có thông tin để chuyển khoản thủ công.
4. Student có thể ẩn dialog khi đơn Pending và mở lại trong giỏ. `/profile/payments` cho xem các đơn và mở lại QR của đơn Pending. Frontend hỏi trạng thái đơn định kỳ; trạng thái có Pending, Paid, Expired, Cancelled, Failed.
5. Khi đơn thành Paid, giỏ và quyền sở hữu/tiến độ được tải lại; người dùng có thể tới hồ sơ rồi vào khóa học/đề thi đã mua. Hết hạn/thất bại/hủy có trạng thái kết thúc trong dialog và lịch sử; audit không suy ra thao tác hoàn tiền hay trả lại đơn không có trên UI.

**Lưu ý:** Nút tạo đơn bị vô hiệu hóa khi tổng được chọn `<= 0`. Mặc dù thẻ đề có thể ghi “Miễn phí”, frontend hiện chưa có nhánh checkout miễn phí qua nút này; designer cần ghi nhận đây là giới hạn hiện trạng, không tự vẽ flow đăng ký miễn phí.

**Nguồn:** [Cart](../../src/features/user/cart/pages/cart.tsx), [PaymentHistory](../../src/features/user/payments/history/pages/history.tsx), [OrderCard](../../src/features/user/payments/history/_components/payment-order-card.tsx), [payment query](../../src/entities/queries/payment-module/payment-order.query.ts).

## 5. Học khóa học và theo dõi tiến độ

1. Từ `/profile/courses` tìm/chọn khóa học, hoặc từ chi tiết khóa học đã sở hữu bấm **Học ngay**/mở tên bài → `/courses/:id/learn`. Trang chỉ tải nội dung bài sau khi kiểm tra quyền học qua dữ liệu tiến độ.
2. Student chọn phần/bài trong đề cương, chuyển bài trước/sau. URL ghi `sectionId` và `lessonId`; mở trực tiếp URL đúng bài, còn ID không khớp thì trang chọn phần/bài đầu có sẵn.
3. Bài video là YouTube embed hoặc trình phát video URL; bài tài liệu có preview PDF và link mở file; bài viết hiển thị Markdown. Nội dung trống, video đang xử lý/thất bại, tải bài lỗi có state riêng.
4. Bấm **Đánh dấu hoàn thành phần học** trên phần tương ứng; trang tải lại tiến độ tổng (số phần/bài hoàn thành và phần trăm). Đây là thao tác hoàn thành **phần**, không có nút hoàn thành từng bài trong UI hiện tại. Phản hồi tiến độ không liệt kê ID phần đã hoàn thành, nên UI không đánh dấu riêng từng phần là đã xong.
5. Không có quyền học, khóa học/bài lỗi hoặc khóa chưa có nội dung có đường quay về chi tiết/danh mục.

**Nguồn:** [màn học](../../src/features/course/learn/pages/course-learn.tsx), [điều phối bài](../../src/features/course/learn/hooks/use-course-learn.ts), [viewer](../../src/features/course/learn/_components/lesson-viewer.tsx), [course-learning](../course-learning.md).

## 6. Làm bài thi, tiếp tục bài dở và xem kết quả

1. Từ chi tiết đề hoặc `/profile/exams`, student sở hữu đề bấm **Bắt đầu** → `/exams/:id/take`. Vào không có `attemptId` tạo một lượt mới; URL được cập nhật với ID lượt để reload tiếp tục đúng lượt. Từ `/exams/:id/history`, lượt chưa nộp dùng **Tiếp tục** với `?attemptId=…`.
2. Màn làm bài hiện một câu tại một thời điểm, thời gian còn lại, số câu đã trả lời, nút trước/sau và bảng câu; chọn đáp án, đánh dấu câu để xem lại. Đáp án được lưu nền sau khi thay đổi và cố gắng lưu khi rời trang. Dấu “xem lại” là trạng thái UI trong lượt hiện tại; không được mô tả như một nội dung đã lưu vào lịch sử.
3. Bấm **Nộp bài** mở xác nhận kèm số đã trả lời/chưa trả lời; xác nhận gửi toàn bộ đáp án. Bấm **Thoát** cũng có xác nhận nhưng giữ bài dở để tiếp tục. Khi hết giờ, UI tự nộp; nộp lỗi hiện thông báo để xử lý lại.
4. Nộp thành công → `/exams/:id/attempts/:attemptId`: điểm, đạt/chưa đạt, thời gian, số đúng/sai/bỏ qua, mã chứng chỉ nếu backend trả về. Có **Làm lại**, **Xem chi tiết** khi đủ dữ liệu, và về danh mục.
5. Màn **Xem chi tiết** cho đi từng câu, thấy lựa chọn của mình và đáp án đúng; có bảng câu và lối về kết quả. Khi mở qua lịch sử/reload, trang tự đọc lại kết quả; nếu không lấy được chữ đáp án từ dữ liệu hiện có, UI có thể chỉ hiện ID đáp án.
6. Lịch sử phân trang cho tiếp tục lượt chưa nộp hoặc xem lượt đã nộp. Lượt đã hết hạn có thể được backend chốt khi đọc; tiếp tục lượt đã chốt/không còn sẽ được đưa về lịch sử hoặc hiện thông báo hết hạn. Chưa sở hữu đề thì màn làm bài đưa về chi tiết.

**Nguồn:** [màn làm bài](../../src/features/user/exams/take/pages/exam-take.tsx), [lưu nền](../../src/features/user/exams/take/hooks/use-exam-autosave.ts), [lịch sử](../../src/features/user/exams/history/pages/exam-history.tsx), [kết quả](../../src/features/user/exams/result/pages/exam-result.tsx), [xem chi tiết](../../src/features/user/exams/result/pages/exam-review.tsx).

## 7. Bình luận và thông báo

### Bình luận khóa học/đề thi

- Tại trang chi tiết khóa học, khách có thể đọc bình luận; student đăng nhập có thể gửi bình luận gốc, trả lời, xem/ẩn trả lời, sửa hoặc xóa bình luận của mình. Form khóa học không gửi điểm sao.
- Tại trang chi tiết đề thi, student có thể đọc, bình luận, trả lời, sửa/xóa bình luận của mình. Khi sở hữu đề và chưa từng chấm sao, form bình luận gốc có bộ chọn điểm; điểm đánh giá của người dùng chỉ được lấy một lần để tính tổng hợp.
- Bình luận được phân trang; có trạng thái trống, đang tải, lỗi/thử lại và lỗi ghi dữ liệu. Quyền/trạng thái nội dung còn được backend kiểm tra, vì vậy có thể có lỗi sau khi bấm dù UI đang hiện form.

### Thông báo

1. Khi đăng nhập, chuông hiển thị số chưa đọc và danh sách phân trang; chọn một mục đánh dấu đã đọc rồi mở URL nội bộ nếu được cung cấp. Có thể **Đánh dấu tất cả đã đọc**.
2. Những loại liên quan student được ghi nhận: thanh toán thành công, người khác trả lời bình luận gốc của mình, kết quả đơn xin instructor. Cơ chế realtime cập nhật danh sách/số chưa đọc; khi mất kết nối, thông báo đã lưu vẫn có thể xem khi kết nối lại.
3. Không suy ra chức năng chat từ mã loại `CHAT_MESSAGE_RECEIVED`: router student hiện không có màn hình chat. Các thông báo phê duyệt khóa học/đề thi thuộc vai trò Instructor, không đưa vào flow student.

**Nguồn:** [bình luận khóa học](../../src/features/course/detail/_components/course-comments.tsx), [bình luận đề thi](../../src/features/common/exams/_components/exam-comments/exam-comments.tsx), [chuông](../../src/widgets/notifications/notification-bell.tsx), [tài liệu thông báo](../notifications.md).

## 8. Hồ sơ và lịch sử cá nhân

1. Avatar/menu → `/profile` xem số khóa học/đề thi đã ghi danh, món trong giỏ, khóa học gần đây và tiến độ, đề thi gần đây.
2. `/profile/information`: sửa họ tên, ngày sinh, giới tính, địa chỉ, tỉnh/phường, nghề nghiệp, trình độ rồi lưu; đổi tỉnh sẽ đặt lại phường. Ảnh đại diện được tải lên riêng và có trạng thái chờ xử lý/cập nhật; email chỉ hiển thị theo hồ sơ, không có form sửa email tại đây.
3. `/profile/courses` và `/profile/exams`: tìm trong nội dung đã sở hữu, phân trang, mở chi tiết; danh sách đề còn có nút bắt đầu nếu đề đang khả dụng. `/profile/payments` ghi các đơn và trạng thái như flow thanh toán.

**Nguồn:** [tổng quan](../../src/features/user/overview/pages/overview.tsx), [thông tin](../../src/features/user/information/pages/information.tsx), [khóa học của tôi](../../src/features/user/courses/pages/courses.tsx), [đề thi của tôi](../../src/features/user/exams/pages/exams.tsx).

## 9. Student nộp hồ sơ trở thành instructor

1. Từ `/instructors` hoặc sidebar hồ sơ, student mở `/profile/instructor-application`. Trang cho biết mức đầy đủ của thông tin cá nhân và số loại giấy tờ đã tải; link đi tới `/profile/information` và `/profile/documents`.
2. Trong giấy tờ, mỗi loại yêu cầu có trạng thái thiếu/đã tải/đang xử lý. Chọn file JPG/JPEG/PNG/WEBP/BMP/PDF/DOC/DOCX tối đa 20 MB; tải mới hoặc thay, xem file nếu có URL, xóa sau xác nhận. Upload đi qua job xử lý: UI theo dõi hoàn tất/lỗi/quá thời gian chờ rồi cập nhật danh sách. Giấy tờ cũ vẫn có phần lịch sử.
3. Quay lại trang đơn: nút **Nộp hồ sơ** mở xác nhận. UI khóa nút khi đang có đơn Pending/Approved hoặc đã có 3 đơn; trang hiển thị các đơn Pending/Approved/Denied theo thời gian và ghi chú từ chối nếu có. Sau khi gửi thành công, danh sách cập nhật; gửi lỗi hiển thị thông báo backend.
4. Hai khối “hồ sơ” và “giấy tờ” là chỉ dẫn kiểm tra; nút nộp của frontend không tự khóa theo `profileReady`/`documentCount`. Vì vậy màn mobile cần thể hiện rõ gợi ý chuẩn bị và lỗi từ backend, không diễn giải dấu hoàn thành UI như điều kiện duyệt chắc chắn. Khi tài khoản chuyển sang Instructor, các màn hình quản lý Instructor nằm ngoài audit.

**Nguồn:** [trang giới thiệu](../../src/features/common/instructors/pages/instructors.tsx), [đơn](../../src/features/user/instructor-application/pages/instructor-application.tsx), [giấy tờ](../../src/features/user/documents/pages/documents.tsx), [thông tin](../../src/features/user/information/pages/information.tsx).

## 10. Trợ giúp, ngôn ngữ và giới hạn chức năng

- Trang Help Center tìm/lọc FAQ viết sẵn, mở câu hỏi để đọc, xóa bộ lọc khi không có kết quả và mở email hỗ trợ qua ứng dụng email. Nhãn `planned` trên FAQ là nội dung biên tập của trang, không phải kiểm tra tự động trạng thái feature.
- Website dùng hai locale `vi/en`; các route, ngày, số và tiền được hiển thị theo locale. Thiết kế mobile cần có chỗ cho chuỗi ở cả hai ngôn ngữ và trạng thái của form, dialog, PDF/video, bảng lịch sử, danh sách thông báo.
- Ô tìm kiếm header, các mục chữ ở footer gắn nhãn “sắp ra mắt”, social icon dạng placeholder, ảnh minh họa chat và phát biểu tiếp thị trên trang chủ không tạo flow tương tác mới. Có mã chứng chỉ trong kết quả thi khi được trả về, nhưng không có route tải chứng chỉ riêng.

**Nguồn:** [HelpCenter](../../src/features/common/help-center/pages/help-center.tsx), [UserLayout](../../src/app/layouts/user-layout/user-layout.tsx), [Home](../../src/features/common/home/pages/home.tsx), [ResultHero](../../src/features/user/exams/result/_components/result-hero.tsx), [i18n](../internationalization.md).
