# Flow nghiệp vụ student

Các bước mô tả website hiện tại. Route bỏ `/vi` hoặc `/en`. [Bản đồ màn hình](./student-screens.md) ghi dữ liệu và trạng thái chi tiết; một nút xuất hiện trên UI không bảo đảm backend chấp nhận thao tác.

## 1. Từ khách thành tài khoản student

1. Khách đi từ Trang chủ, Help Center hoặc Login tới `/register`, nhập họ/tên, email, mật khẩu/xác nhận, ngày sinh, giới tính, tỉnh/phường, địa chỉ và chấp nhận điều khoản. Form kiểm tra từng field; danh mục tỉnh lỗi có nút thử lại.
2. Đăng ký thành công tới `/check-email`; người dùng mở link `/active-account?token=…`. Kích hoạt có trạng thái đang xử lý, thành công, thiếu token, lỗi/thử lại. **Đăng ký và kích hoạt không tự đăng nhập.** Trang kiểm tra email không có nút gửi lại link.
3. Người dùng tới `/login`, nhập email/mật khẩu hoặc dùng Google. Sau xác thực, frontend tải hồ sơ để tạo phiên; URL quay lại được kiểm tra an toàn. Google callback sai/hết hạn/bị từ chối cho đường trở về login.
4. Khách mở route cần phiên, hoặc bấm Thêm giỏ/Mua ngay ở trang công khai, sẽ tới login với `returnUrl`. Sau login quay lại nơi đã đứng; hành động mua trước login **chưa được thực hiện**, cần bấm lại.
5. Từ avatar hoặc menu, student đăng xuất; phiên và dữ liệu cache riêng được xóa rồi về login. Trong lúc khôi phục phiên, route bảo vệ hiển thị trạng thái đang kiểm tra.

**Khôi phục mật khẩu:** `/login` → `/forgot-password` nhập email → `/reset-email` → link email `/reset-password?token=…` nhập mật khẩu mới/xác nhận → `/reset-success` → login. Link thiếu/hết hiệu lực và lỗi gửi có lối xin link mới; vào thẳng trang thành công không tạo một flow hợp lệ.

**Nguồn:** [register](../../src/features/auth/register/hooks/use-register.ts), [login](../../src/features/auth/login/hooks/use-login.ts), [Google callback](../../src/features/auth/google/pages/google-callback.tsx), [password pages](../../src/features/auth/password/pages/reset-password.tsx), [route guard](../../src/app/router/config/route-guards.tsx).

## 2. Khám phá bằng điều hướng và tìm kiếm

1. Từ header hoặc trang chủ, khách/student đi tới danh mục khóa học, đề thi, trang giới thiệu instructor hoặc trợ giúp. Trang chủ có nhiều khối biên tập tĩnh; ảnh chat không mở một chức năng chat student.
2. **Tìm kiếm toàn cục:** mở ô header hoặc drawer trên viewport hẹp, gõ từ khóa; sau 350 ms hệ thống tìm cả khóa học và đề thi. Kết quả có ảnh, tiêu đề, loại; chọn để vào chi tiết. Có trạng thái gợi ý, đang nhập, tải, rỗng, lỗi/thử lại. Đóng tìm kiếm xóa từ khóa.
3. **Danh mục khóa học:** gửi từ khóa, lọc loại/tag/chủ đề/khoảng giá, sắp xếp, phân trang, reset. Kết quả lỗi/rỗng/không khớp có state riêng. **Danh mục đề thi:** tìm/xóa từ khóa và phân trang; ảnh đề mẫu trong hero chỉ là minh họa.
4. **Help Center:** tìm/lọc FAQ tĩnh, mở câu hỏi, xóa lọc, dùng `mailto:` để liên hệ hỗ trợ. Nhãn `planned` trên FAQ không phải nguồn quyết định chức năng web có đang hoạt động hay không.

**Nguồn:** [GlobalSearch](../../src/widgets/global-search/global-search.tsx), [Courses](../../src/features/course/list/pages/courses.tsx), [Exams](../../src/features/common/exams/pages/exams.tsx), [HelpCenter](../../src/features/common/help-center/pages/help-center.tsx).

## 3. Chọn khóa học hoặc đề thi để mua

1. Mở `/courses/:id` để xem mô tả, giảng viên, giá/khuyến mãi, thống kê, đề cương phần/bài và bình luận. Nếu chưa sở hữu, **Thêm giỏ** giữ nguyên trang; **Mua ngay** thêm món rồi đến `/cart?focus=course:<id>`.
2. Mở `/exams/:id` để xem thông tin thi, cấu trúc, giá với đề độc lập, đánh giá, bình luận, đề liên quan. Nếu chưa sở hữu, tương tự có Thêm giỏ/Mua ngay; nếu đã ở giỏ thì CTA đưa về giỏ. Nếu đã sở hữu, CTA chuyển thành Bắt đầu và Lịch sử.
3. Thẻ đề gắn khóa học có nhãn quyền truy cập theo khóa nhưng vẫn có nút thêm giỏ; trang chi tiết vẫn có thể render CTA mua khi chưa sở hữu. Nếu backend không cho mua lẻ, UI sẽ nhận lỗi; audit không biến loại đề này thành một sản phẩm độc lập chắc chắn mua được.
4. Khi đang là khách, bấm mua dẫn login rồi quay về trang trước, sau đó cần bấm lại. Khi đã sở hữu khóa học, đề cương có link tới đúng bài; khối mua trở thành tiến độ và **Học ngay**.

**Nguồn:** [course detail](../../src/features/course/detail/pages/course-detail.tsx), [exam detail](../../src/features/common/exams/detail/pages/exam-detail.tsx), [exam card](../../src/features/common/exams/_components/exam-card.tsx).

## 4. Giỏ hàng → voucher → QR → quyền truy cập

1. Vào `/cart` thấy hai nhóm khóa học/đề thi. Vào bình thường chọn sẵn mọi món; `?focus=…` từ Mua ngay chọn sẵn một món. Student chọn từng món/cả nhóm hoặc xóa món; tổng chỉ tính món đang chọn.
2. Nhập mã voucher và bấm Áp dụng để xem giảm giá/tổng. Có thể xóa voucher; đổi tập món khiến hệ thống tính lại. Mã trống/sai, chưa chọn món hoặc lỗi preview hiển thị lỗi. Nút tạo đơn bị khóa khi không chọn món, tổng `<= 0`, voucher chưa hợp lệ/đang tính lại, đang tạo đơn hoặc đã có đơn Pending.
3. Bấm Thanh toán tạo đơn đúng các món chọn; URL có `?order=<paymentCode>` và dialog mở. Dialog hiện trạng thái, thời gian còn lại, QR, mã, ngân hàng, tài khoản, số tiền; QR thiếu/hỏng vẫn cho thông tin chuyển khoản thủ công.
4. Student có thể ẩn dialog khi đơn Pending và mở lại trong giỏ hoặc từ `/profile/payments`. UI hỏi trạng thái đơn định kỳ. Đơn có thể Pending, Paid, Expired, Cancelled, Failed; màn lịch sử ghi mã, sản phẩm, giá, giảm, tổng và ngày trả khi có.
5. Khi Paid, giỏ và quyền sở hữu được tải lại; user đi tới hồ sơ để vào nội dung đã mua. Hết hạn/hủy/thất bại là trạng thái kết thúc trên UI; không có luồng hoàn tiền ở frontend student. Món có giá 0 không đi qua nút tạo đơn hiện tại vì nút bị khóa khi tổng `<= 0`.

**Nguồn:** [Cart](../../src/features/user/cart/pages/cart.tsx), [PaymentHistory](../../src/features/user/payments/history/pages/history.tsx), [OrderCard](../../src/features/user/payments/history/_components/payment-order-card.tsx).

## 5. Học khóa học và mở đề thi gắn khóa

1. Từ `/profile/courses`, tổng quan hồ sơ hoặc chi tiết khóa đã sở hữu, user vào `/courses/:id/learn`. Trang kiểm tra quyền bằng tiến độ trước khi hiển thị bài; không có quyền thì quay về chi tiết/danh mục.
2. Chọn phần/bài trong đề cương, chuyển bài trước/sau. `sectionId`/`lessonId` trong URL cho phép mở đúng bài; ID không khớp được đưa về bài có sẵn. Video là YouTube hoặc URL video; tài liệu có tài nguyên và preview PDF khi hỗ trợ; bài viết là Markdown. Bài trống, video đang xử lý/thất bại, lỗi tải bài đều có state.
3. Bấm **Đánh dấu hoàn thành phần học**. Progress được tải lại: số phần/bài hoàn thành và phần trăm. UI hiện không có nút hoàn thành từng bài; response progress không liệt kê ID từng phần đã hoàn thành.
4. Nếu khóa có một đề thi gắn kèm, chi tiết khóa đã sở hữu hiển thị nút **Làm bài thi** nhưng chỉ bật khi tiến độ đạt 100%; nếu đã có lượt thi thì có **Lịch sử**. Lối này truyền `courseId` sang màn thi, lịch sử và kết quả để có đường về khóa học. Nút Bắt đầu ở chi tiết đề và thẻ `/profile/exams` chỉ xét trạng thái đề, không tự xét tiến độ khóa học; tạo lượt có thể bị backend từ chối nếu điều kiện học chưa đủ.

**Nguồn:** [CourseLearn](../../src/features/course/learn/pages/course-learn.tsx), [learn hook](../../src/features/course/learn/hooks/use-course-learn.ts), [course detail](../../src/features/course/detail/pages/course-detail.tsx), [course-learning](../course-learning.md).

## 6. Làm bài → tiếp tục → nộp → kết quả

1. Đã sở hữu đề và đề Active/Published: từ chi tiết hoặc `/profile/exams`, bấm Bắt đầu tới `/exams/:id/take`. Không có `attemptId` tạo lượt mới; URL được cập nhật bằng ID lượt. Từ lịch sử, lượt chưa nộp dùng **Tiếp tục** với `?attemptId=…` để mở đúng lượt.
2. Màn thi hiển thị từng câu, phương án, đồng hồ, số đã trả lời và bảng câu. Student chọn đáp án, đánh dấu xem lại, đi trước/sau hoặc nhảy câu. Đáp án lưu nền sau thay đổi và được cố gắng lưu khi rời trang; cờ xem lại chỉ là trạng thái UI trong lượt hiện tại.
3. **Nộp bài** mở xác nhận với số đã/chưa trả lời rồi gửi toàn bộ đáp án. **Thoát** có xác nhận và giữ bài dở. Hết giờ UI tự nộp. Lỗi lưu/nộp, lượt hết hạn/đã nộp ở phiên khác hoặc không còn tồn tại có thông báo/lối về phù hợp.
4. Thành công mở `/exams/:id/attempts/:attemptId`: điểm, đạt/chưa đạt, thời gian, đúng/sai/bỏ qua, mã chứng chỉ nếu có. Có Làm lại, Xem chi tiết khi đủ dữ liệu, và lối về danh mục hoặc khóa học theo `courseId`.
5. Xem chi tiết cho đi từng câu, so sánh đáp án của mình với đáp án đúng. Có bảng câu và lối về kết quả. Khi dữ liệu thiếu chữ phương án, UI có thể chỉ hiển thị ID. Link vào review hiện không giữ `courseId`, vì vậy quay về kết quả từ review cũng mất lối về khóa học theo query này. `/exams/:id/history` phân trang và ghi chú chỉ hiển thị 20 bài làm mới nhất dù tổng lượt có thể lớn hơn; lượt hết hạn có thể được backend chốt khi đọc.

**Nguồn:** [ExamTake](../../src/features/user/exams/take/pages/exam-take.tsx), [ExamHistory](../../src/features/user/exams/history/pages/exam-history.tsx), [ExamResult](../../src/features/user/exams/result/pages/exam-result.tsx), [ExamReview](../../src/features/user/exams/result/pages/exam-review.tsx).

## 7. Xem chứng chỉ

1. Từ sidebar hồ sơ hoặc nút **Xem chứng chỉ** ở kết quả thi có ngữ cảnh khóa học và mã chứng chỉ, student tới `/profile/certificates`.
2. Danh sách hiển thị tên/ảnh khóa, mã chứng chỉ, ngày cấp và ngày hoàn thành nếu có. Chọn một thẻ mở dialog; frontend tải PDF bằng request có xác thực rồi xem trong iframe. Có tải, 404/không sẵn có, PDF lỗi/không hợp lệ và thử lại.
3. Danh sách trống có màn trạng thái riêng. UI hiện không có nút tải file PDF trực tiếp; mã chứng chỉ trên màn kết quả chỉ là thông tin và lối tới danh sách khi điều kiện hiển thị thỏa.

**Nguồn:** [Certificates](../../src/features/user/certificates/list/pages/certificates.tsx), [PDF preview](../../src/features/user/certificates/list/_components/certificate-pdf-preview.tsx), [ResultHero](../../src/features/user/exams/result/_components/result-hero.tsx).

## 8. Bình luận, đánh giá và thông báo

- **Bình luận khóa học:** khách đọc tại chi tiết; student đăng nhập có thể gửi gốc/trả lời, xem hoặc ẩn trả lời, sửa/xóa bình luận của mình. Form không gửi điểm sao.
- **Bình luận đề thi:** tương tự; khi đã sở hữu và chưa từng chấm sao, form gốc có bộ chọn sao. Chi tiết đề hiển thị tổng hợp điểm. Backend có thể từ chối thao tác theo quyền/trạng thái đối tượng dù form đang hiện.
- **Thông báo:** chuông chỉ xuất hiện khi có phiên. Mở danh sách, đánh dấu từng mục/tất cả, chọn mục để đi tới URL nội bộ nếu có. Các thông báo phù hợp student gồm thanh toán, trả lời bình luận và kết quả đơn instructor. Realtime làm mới danh sách; khi mất kết nối, thông báo đã lưu vẫn được truy vấn khi mở lại. Mã loại chat không tạo màn chat student.

**Nguồn:** [CourseComments](../../src/features/course/detail/_components/course-comments.tsx), [ExamComments](../../src/features/common/exams/_components/exam-comments/exam-comments.tsx), [NotificationBell](../../src/widgets/notifications/notification-bell.tsx).

## 9. Hồ sơ cá nhân, giấy tờ và đơn instructor

1. Avatar/menu → `/profile`: thấy tổng số nội dung đã sở hữu/món trong giỏ và các khóa học/đề thi gần đây; có thể mở các mục. `/profile/courses` và `/profile/exams` cho tìm trong nội dung đã sở hữu và phân trang; lịch sử thanh toán nằm ở `/profile/payments`.
2. `/profile/information`: sửa họ/tên, ngày sinh, giới tính, địa chỉ, tỉnh/phường, nghề nghiệp, trình độ rồi lưu; thay avatar qua upload/job riêng. Email và số điện thoại là thông tin chỉ đọc ở màn này. Đổi tỉnh xóa lựa chọn phường cũ.
3. `/profile/documents`: theo các loại giấy tờ yêu cầu, tải/thay file hợp lệ tối đa 20 MB, xem file nếu có link, xác nhận xóa, xem giấy tờ cũ. Upload bất đồng bộ có trạng thái xử lý, thất bại và quá thời gian chờ.
4. `/profile/instructor-application`: thấy mức đầy đủ hồ sơ và giấy tờ, đi bổ sung, xác nhận gửi đơn; theo dõi Pending/Approved/Denied và lý do từ chối nếu có. UI khóa gửi khi có đơn Pending/Approved hoặc đã có 3 đơn. Chỉ số đầy đủ là hướng dẫn; backend quyết định cuối cùng tính hợp lệ của đơn. Sau khi chuyển vai trò, panel Instructor ngoài phạm vi audit.

**Nguồn:** [Overview](../../src/features/user/overview/pages/overview.tsx), [Information](../../src/features/user/information/pages/information.tsx), [Documents](../../src/features/user/documents/pages/documents.tsx), [Application](../../src/features/user/instructor-application/pages/instructor-application.tsx).

## 10. Ngôn ngữ và trạng thái xuyên suốt

- UI có `vi/en`; URL, ngày, số, tiền và nội dung được hiển thị theo locale. Nội dung dài cần được giữ đủ trong form, thẻ, bảng, modal và drawer khi thiết kế mobile.
- Mọi flow đọc dữ liệu cần cân nhắc tải, rỗng, không khớp tìm kiếm, lỗi/thử lại. Flow ghi dữ liệu cần chặn bấm lặp, phản hồi pending, lỗi field/API và xác nhận ở các bước không thể bỏ qua.
- Trạng thái thiếu dữ liệu, ảnh/QR/PDF/video lỗi, ID sai, chưa sở hữu, đề không khả dụng và phiên hết hạn phải có đường thoát rõ. Đây là kiểm kê trạng thái web hiện tại, không tự đề xuất chính sách mua, hoàn tiền, chấm thi hay cấp chứng chỉ mới.

**Nguồn:** [i18n](../internationalization.md), [error handling](../error-handling.md), [route guards](../../src/app/router/config/route-guards.tsx).
