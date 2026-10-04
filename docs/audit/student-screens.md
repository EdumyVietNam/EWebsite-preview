# Bản đồ màn hình và dữ liệu student

Đọc [phạm vi và quy ước](./README.md) trước khi dùng tài liệu này. Route không kèm `/vi` hoặc `/en`. **Công khai** nghĩa là khách chưa đăng nhập mở được trang; hành động ghi dữ liệu trên trang đó vẫn có thể yêu cầu phiên. Mỗi mục nêu dữ liệu **được render**, không phải toàn bộ field mà API trả về.

## Bề mặt dùng chung

### Header, điều hướng và tìm kiếm

- **Dữ liệu:** logo; menu Trang chủ, Khóa học, Đề thi, Giảng viên, Trợ giúp; locale `vi/en`; số món giỏ (chỉ khi đăng nhập); tên/ảnh đại diện hoặc chữ viết tắt của user; chuông với số chưa đọc. Mobile web dùng drawer menu. Breadcrumb xuất hiện theo cấu hình route.
- **Hành động:** đổi ngôn ngữ, mở giỏ, hồ sơ hoặc login, đăng xuất. Tìm kiếm toàn cục từ header: gõ từ khóa, đợi 350 ms, thấy kết quả **khóa học/đề thi** với ảnh, tiêu đề, loại; chọn kết quả để vào chi tiết. Header rộng dùng dropdown, viewport hẹp dùng drawer trên cùng.
- **Trạng thái:** gợi ý trước khi gõ, đang nhập, đang tải, không có kết quả, lỗi/thử lại; ảnh lỗi có biểu tượng thay thế; drawer/menu mở hoặc đóng. Rời/đóng tìm kiếm xóa từ khóa. Giỏ và chuông chỉ lấy dữ liệu riêng khi có phiên.
- **Nguồn:** [UserLayout](../../src/app/layouts/user-layout/user-layout.tsx), [GlobalSearch](../../src/widgets/global-search/global-search.tsx), [search hook](../../src/widgets/global-search/hooks/use-global-search.ts).

### Chuông thông báo · chỉ khi đăng nhập

- **Dữ liệu:** số chưa đọc; mỗi mục có nội dung theo loại thông báo, thời điểm và trạng thái đã/chưa đọc; danh sách chia trang 10 mục. Loại liên quan student gồm thanh toán thành công, trả lời bình luận và trạng thái đơn instructor.
- **Hành động:** mở chuông, chọn mục để đánh dấu đã đọc và đi tới URL nội bộ nếu có; đánh dấu tất cả; trang trước/sau. SignalR làm mới số đếm và danh sách khi có sự kiện.
- **Trạng thái:** tải, trống, lỗi/thử lại, lỗi đánh dấu tất cả, đang gửi. Thông báo không có URL chỉ được đánh dấu đọc. Mã `CHAT_MESSAGE_RECEIVED` có template nhưng không có màn chat student.
- **Nguồn:** [NotificationBell](../../src/widgets/notifications/notification-bell.tsx), [notification model](../../src/entities/viewmodels/user-notification-response/index.ts).

### Footer trên các trang User

- **Dữ liệu:** giới thiệu thương hiệu, nhóm thông tin/khóa học/hỗ trợ, địa chỉ và liên hệ. Các nhãn About, nghề nghiệp, danh mục, FAQ, điều khoản, riêng tư, hoàn tiền và biểu tượng Facebook/YouTube/Zalo/TikTok chỉ là chữ/placeholder “sắp ra mắt”.
- **Hành động thật:** logo về Trang chủ; link tới trang instructor/Help Center; số điện thoại mở `tel:`, email mở `mailto:`. Dòng tên miền ở footer cũng link về Trang chủ trong web hiện tại.
- **Nguồn:** [UserLayout](../../src/app/layouts/user-layout/user-layout.tsx).

### Hồ sơ và trạng thái hệ thống

- Sidebar hồ sơ hiển thị avatar, tên, email và lối tới tổng quan, thông tin, khóa học, đề thi, chứng chỉ, thanh toán, giấy tờ, đơn instructor. [Nguồn](../../src/features/user/_components/navigation/profile-sidebar.tsx).
- Route cần phiên có trạng thái **đang kiểm tra phiên** rồi chuyển khách tới login với `returnUrl`. Đăng xuất xóa phiên/cache riêng và về login. URL sai/không được hỗ trợ có trang 404; ID sai, không tìm thấy, không sở hữu hoặc đối tượng không còn khả dụng có trạng thái và lối thoát theo từng trang. [Nguồn](../../src/app/router/config/route-guards.tsx), [NotFound](../../src/features/common/not-found/pages/not-found.tsx).

## Khám phá và hỗ trợ

### `/` · Trang chủ · công khai

- **Dữ liệu:** hero/carousel, lời giới thiệu, lợi ích, khối giảng viên, đánh giá, thống kê và hình minh họa. Đây chủ yếu là nội dung tĩnh, không phải số liệu tài khoản hay chat trực tiếp.
- **Hành động:** CTA tới đăng ký, trang giới thiệu instructor hoặc danh mục khóa học; điều hướng chung ở header/footer.
- **Nguồn:** [Home](../../src/features/common/home/pages/home.tsx).

### `/courses` · Danh mục khóa học · công khai

- **Dữ liệu:** tổng số kết quả và số loại khóa học; mỗi thẻ có ảnh bìa, tên, mô tả nếu có, loại/tag/chủ đề khi tra được, điểm sao và số đánh giá hoặc nhãn chưa có đánh giá, số bài/đề/học viên, giảng viên/ảnh đại diện hoặc fallback, giá/giá gốc khi khuyến mãi. Danh mục loại, tag, chủ đề lấy từ API riêng.
- **Hành động:** gửi từ khóa; lọc loại, tag, chủ đề, các khoảng giá định sẵn; sắp xếp mới/cũ hoặc giá tăng/giảm; reset; phân trang; mở chi tiết; thêm giỏ hoặc Mua ngay. Mua ngay thêm giỏ rồi đến `/cart?focus=course:<id>`.
- **Trạng thái:** skeleton, lỗi danh sách/thử lại, lỗi tải bộ lọc/thử lại, rỗng hoặc không khớp, đang thêm/mua. Khách bấm mua được chuyển login rồi quay lại trang; hành động mua cần bấm lại.
- **Nguồn:** [Courses](../../src/features/course/list/pages/courses.tsx), [CourseCard](../../src/features/course/list/_components/course-card.tsx), [useCourses](../../src/features/course/list/hooks/use-courses.ts).

### `/courses/:id` · Chi tiết khóa học · công khai

- **Dữ liệu:** ảnh bìa nền, loại/tag/chủ đề, tên, mô tả, giảng viên/ảnh, số bài/đề/học viên, điểm và số đánh giá nếu có, tổng thời lượng, ngày cập nhật. Đề cương gồm phần (tên/mô tả) và bài (tên, loại, thời lượng). Khối mua hiện giá/khuyến mãi; khối đã sở hữu hiện ngày ghi danh và tiến độ phần học. Bình luận ở cuối trang.
- **Hành động:** chưa sở hữu: thêm giỏ hoặc Mua ngay. Đã sở hữu: Học ngay, mở trực tiếp bài trong đề cương; nếu khóa có đề gắn, có nút làm đề và xem lịch sử khi đã có lượt. Nút làm đề chỉ bật khi `progress >= 100%` và đã tải được đề.
- **Trạng thái:** ID sai, tải/lỗi/thử lại, đang xác định quyền, chưa/đã sở hữu, đang thêm giỏ, chưa có đề gắn, đề đang tải, tiến độ chưa đủ để thi. Quyền sở hữu học dựa trên ghi danh/progress; backend vẫn kiểm tra quyền khi mở nội dung.
- **Nguồn:** [CourseDetail](../../src/features/course/detail/pages/course-detail.tsx), [detail hook](../../src/features/course/detail/hooks/use-course-detail.ts).

### `/exams` · Danh mục đề thi · công khai

- **Dữ liệu:** hero giới thiệu/ảnh đề mẫu tĩnh; số kết quả; thẻ đề có ảnh, tên, mô tả, danh mục, giảng viên/ảnh hoặc fallback, số câu mỗi lượt, tổng số câu, thời lượng, điểm đạt nếu có và giá với đề độc lập. Đề gắn khóa có nhãn quyền truy cập theo khóa học.
- **Hành động:** gửi/xóa từ khóa, phân trang, mở chi tiết, thêm giỏ trên mọi thẻ; Mua ngay nằm trên thẻ đề độc lập. Khách được đưa tới login trước khi thêm.
- **Trạng thái:** đang tải, lỗi/thử lại, không có đề/không khớp, đang thêm/mua. Thẻ đề gắn khóa vẫn có CTA thêm giỏ trong UI; không suy ra backend cho mua lẻ.
- **Nguồn:** [Exams](../../src/features/common/exams/pages/exams.tsx), [ExamCard](../../src/features/common/exams/_components/exam-card.tsx).

### `/exams/:id` · Chi tiết đề thi · công khai

- **Dữ liệu:** ảnh, tên, danh mục, mô tả, loại đề, giảng viên, thời lượng, số câu mỗi lượt/tổng số câu, điểm tối đa, điểm đạt nếu có, số lượt đã làm của user, giá/khuyến mãi đối với đề độc lập, tổng hợp đánh giá và phân bố sao, bình luận, đề liên quan.
- **Hành động:** chưa sở hữu: thêm giỏ/Mua ngay hoặc tới giỏ nếu món đã trong giỏ. Đã sở hữu: bắt đầu nếu Active và Published; xem lịch sử. Mở đề liên quan hoặc bình luận.
- **Trạng thái:** ID sai, tải/lỗi/thử lại, chưa/đã sở hữu, trong giỏ, đề không khả dụng cho lượt mới, dữ liệu đánh giá/đề liên quan trống. Với đề gắn khóa, CTA mua khi chưa sở hữu vẫn có thể hiện; backend có thể từ chối. Chi tiết đề không tự kiểm tra tiến độ khóa học trước khi hiện nút Bắt đầu như chi tiết khóa học.
- **Nguồn:** [ExamDetail](../../src/features/common/exams/detail/pages/exam-detail.tsx), [sidebar](../../src/features/common/exams/detail/_components/exam-detail-sidebar.tsx), [hero](../../src/features/common/exams/detail/_components/exam-detail-hero.tsx).

### `/instructors` · Giới thiệu trở thành instructor · công khai

- **Dữ liệu:** nội dung giới thiệu và quy trình dạng tĩnh.
- **Hành động:** khách tới đăng ký; student tới `/profile/instructor-application`; tới mục quy trình trong trang hoặc Help Center.
- **Nguồn:** [Instructors](../../src/features/common/instructors/pages/instructors.tsx).

### `/help-center` · Trợ giúp · công khai

- **Dữ liệu:** FAQ viết sẵn theo chủ đề, câu hỏi/đáp án, nhãn `available`/`planned`; CTA tài khoản cho khách và địa chỉ email hỗ trợ.
- **Hành động:** tìm từ khóa, chọn chủ đề/tất cả, mở câu hỏi, xóa bộ lọc, tới login/đăng ký, mở ứng dụng email qua `mailto:`.
- **Trạng thái:** không có kết quả. Nhãn và nội dung FAQ không phải phép kiểm tra tự động về chức năng đang hoạt động; không có form/ticket hỗ trợ hay chat student.
- **Nguồn:** [HelpCenter](../../src/features/common/help-center/pages/help-center.tsx).

## Tài khoản và khôi phục truy cập

### `/register` · Đăng ký · công khai

- **Dữ liệu nhập:** họ, tên, email, mật khẩu và xác nhận, ngày sinh, giới tính, tỉnh/phường và địa chỉ, chấp nhận điều khoản. Tỉnh/phường là lựa chọn phụ thuộc nhau; đổi tỉnh đặt lại phường.
- **Hành động:** hiện/ẩn từng mật khẩu, gửi form, tới login. Thành công tới `/check-email`; chưa có phiên.
- **Trạng thái:** lỗi từng trường, lỗi tải tỉnh/thử lại, đang gửi/lỗi API. [Nguồn form](../../src/features/auth/register/_components/register-form.tsx), [hook](../../src/features/auth/register/hooks/use-register.ts).

### `/check-email` và `/active-account?token=…` · Kích hoạt · công khai

- **Dữ liệu:** trang kiểm tra email có địa chỉ email nếu được truyền từ bước đăng ký; trang kích hoạt nhận token từ link email.
- **Hành động:** về login; kích hoạt thành công dẫn tới login. Không có nút gửi lại email kích hoạt trên màn kiểm tra.
- **Trạng thái:** đang kích hoạt, thành công, thiếu token, lỗi/thử lại nếu token còn trong URL. [Nguồn](../../src/features/auth/register/pages/check-email.tsx), [ActiveAccount](../../src/features/auth/register/pages/active-account.tsx).

### `/login` và `/auth/callback` · Đăng nhập · công khai

- **Dữ liệu nhập:** email, mật khẩu; callback Google nhận code/state từ OAuth.
- **Hành động:** hiện/ẩn mật khẩu, đăng nhập bằng email hoặc Google, tới đăng ký/quên mật khẩu. Sau xác thực, frontend tải hồ sơ hiện tại rồi quay lại `returnUrl` hợp lệ hoặc trang mặc định.
- **Trạng thái:** lỗi trường/API, đang đăng nhập/đang tải hồ sơ, phiên đã có thì tự rời login; Google bị từ chối, giao dịch không hợp lệ/hết hạn hoặc lỗi đổi mã có link về login. [Nguồn](../../src/features/auth/login/pages/login.tsx), [form](../../src/features/auth/login/_components/login-form.tsx), [callback](../../src/features/auth/google/pages/google-callback.tsx).

### `/forgot-password` → `/reset-email` → `/reset-password?token=…` → `/reset-success` · Công khai

- **Dữ liệu nhập:** email ở bước yêu cầu link; mật khẩu mới và xác nhận ở bước đặt lại. Các trang giữa/cuối là hướng dẫn hoặc xác nhận.
- **Hành động:** gửi yêu cầu, mở link trong email, đặt lại mật khẩu, trở về login hoặc xin link mới.
- **Trạng thái:** email/mật khẩu không hợp lệ, đang gửi, lỗi API, thiếu/hết hiệu lực token. Mở trực tiếp `/reset-success` khi chưa có trạng thái hoàn tất sẽ trở về quên mật khẩu. [Nguồn](../../src/features/auth/password/pages/forgot-password.tsx), [ResetPassword](../../src/features/auth/password/pages/reset-password.tsx).

## Mua và thanh toán

### `/cart` · Giỏ hàng · cần đăng nhập

- **Dữ liệu:** nhóm khóa học và đề thi; từng món có tên, ảnh/thông tin và giá; số món, các món được chọn, tổng tạm tính, mã voucher/giảm giá/tổng phải trả. Với `?order=<paymentCode>`, dialog hiện trạng thái đơn, thời gian còn lại, QR nếu có, mã thanh toán, ngân hàng, số tài khoản và số tiền.
- **Hành động:** chọn từng món/cả nhóm; bỏ món; nhập, áp dụng hoặc xóa voucher; tạo đơn cho món đã chọn; ẩn/mở lại dialog đơn Pending. `?focus=course:<id>` hoặc `exam:<id>` từ Mua ngay chỉ chọn sẵn món đó, vào giỏ bình thường chọn tất cả.
- **Trạng thái:** tải/lỗi/trống, chưa chọn món, voucher trống/sai/đang tính lại, đang xóa/tạo đơn, QR thiếu/hỏng thì hiện chuyển khoản thủ công. Đơn Pending, Paid, Expired, Cancelled, Failed. Nút tạo đơn bị khóa nếu tổng `<= 0` hoặc có đơn Pending; không có checkout miễn phí trên UI này.
- **Nguồn:** [Cart](../../src/features/user/cart/pages/cart.tsx), [payment status](../../src/entities/viewmodels/payment-order-response/index.ts).

### `/profile/payments` · Lịch sử thanh toán · cần đăng nhập

- **Dữ liệu:** danh sách đơn phân trang; mã, ngày tạo, trạng thái, từng sản phẩm với loại/tiêu đề, tạm tính, giảm giá, tổng, thời điểm trả nếu có.
- **Hành động:** đơn Pending có nút mở lại QR ở `/cart?order=…`; chuyển trang.
- **Trạng thái:** tải/lỗi/thử lại/trống; sản phẩm thiếu hoặc dữ liệu item chưa đầy đủ; Pending có thể được hiển thị là Expired khi đã quá giờ. [Nguồn](../../src/features/user/payments/history/pages/history.tsx), [OrderCard](../../src/features/user/payments/history/_components/payment-order-card.tsx).

## Học tập, thi cử và chứng chỉ

### `/profile` · Tổng quan cá nhân · cần đăng nhập

- **Dữ liệu:** số khóa học/đề thi đã ghi danh, số khóa học/đề thi trong giỏ; tối đa 5 khóa học gần đây (tên, ảnh, ngày ghi danh, tiến độ) và 5 đề thi gần đây (tên, ảnh, ngày ghi danh, thời lượng).
- **Hành động:** mở khóa học/đề gần đây, tới bộ sưu tập tương ứng hoặc giỏ. **Trạng thái:** tải/lỗi/trống từng danh sách. [Nguồn](../../src/features/user/overview/pages/overview.tsx), [dashboard response](../../src/entities/viewmodels/profile-dashboard-response/index.ts).

### `/profile/courses` · Khóa học của tôi · cần đăng nhập

- **Dữ liệu:** tổng số; mỗi thẻ có ảnh, tên, số bài/đề, ngày ghi danh, thanh và phần trăm tiến độ.
- **Hành động:** tìm trong khóa đã sở hữu, phân trang, mở chi tiết. **Trạng thái:** tải/lỗi/thử lại, chưa sở hữu khóa nào, tìm không khớp. [Nguồn](../../src/features/user/courses/pages/courses.tsx).

### `/courses/:id/learn` · Học khóa học · cần đăng nhập và quyền học

- **Dữ liệu:** tên khóa; đề cương phần/bài theo thứ tự, bài đang chọn, tiến độ tổng số phần/bài hoàn thành và phần trăm. Bài video có YouTube embed hoặc video URL; bài tài liệu có danh sách tài nguyên, preview PDF nếu hỗ trợ và link mở file; bài viết hiển thị Markdown. Tên bài, loại, thời lượng xuất hiện khi có dữ liệu.
- **Hành động:** chọn bài, trước/sau; URL có thể giữ `sectionId`/`lessonId`; đánh dấu **phần học** hoàn thành; đọc/gửi bình luận khóa học.
- **Trạng thái:** ID sai, chưa ghi danh, tải/lỗi khóa/progress/bài, khóa chưa có phần hoặc bài, video đang xử lý/thất bại, file không xem trước được. Progress response không cung cấp ID từng phần đã hoàn thành nên UI chỉ hiển thị tổng và không đánh dấu từng phần đã xong.
- **Nguồn:** [CourseLearn](../../src/features/course/learn/pages/course-learn.tsx), [LessonViewer](../../src/features/course/learn/_components/lesson-viewer.tsx), [CourseCurriculum](../../src/features/course/learn/_components/course-curriculum.tsx).

### `/profile/exams` · Đề thi của tôi · cần đăng nhập

- **Dữ liệu:** tổng số; mỗi thẻ có ảnh, danh mục nếu có, tên, thời lượng, tổng số câu, ngày ghi danh.
- **Hành động:** tìm trong đề đã sở hữu, phân trang, mở chi tiết; bắt đầu làm bài nếu Active/Published. **Trạng thái:** tải/lỗi/thử lại, chưa có đề, tìm không khớp, đề không khả dụng cho lượt mới. Nút trên thẻ không tự kiểm tra tiến độ khóa học nếu đề gắn khóa; lỗi điều kiện có thể xuất hiện khi tạo lượt. [Nguồn](../../src/features/user/exams/pages/exams.tsx).

### `/exams/:id/take` · Làm bài · cần đăng nhập và sở hữu đề

- **Dữ liệu:** tên đề, thời gian còn lại, số câu đã trả lời; một câu mỗi lần với nội dung/lựa chọn, bảng câu, câu được đánh dấu xem lại. `?attemptId=…` tiếp tục đúng lượt; `?courseId=…` giữ ngữ cảnh khi vào từ khóa học.
- **Hành động:** chọn đáp án, đánh dấu câu, chuyển câu, xác nhận nộp với số đã/chưa trả lời, xác nhận thoát để giữ bài dở. Thay đổi được lưu nền; hết giờ tự nộp.
- **Trạng thái:** đang tạo/khôi phục đề, chưa sở hữu, lượt hết hạn/đã nộp/không tồn tại, lỗi lưu hoặc nộp, đang nộp, hết giờ. Dấu xem lại là trạng thái UI của lượt hiện tại, không được mô tả như dữ liệu lịch sử bền vững.
- **Nguồn:** [ExamTake](../../src/features/user/exams/take/pages/exam-take.tsx), [autosave](../../src/features/user/exams/take/hooks/use-exam-autosave.ts).

### `/exams/:id/history` · Lịch sử làm bài · cần đăng nhập

- **Dữ liệu:** tên đề, tổng số lượt, bảng phân trang gồm lúc bắt đầu, lúc nộp, điểm, số đúng, trạng thái đã/chưa nộp. Trang ghi chú chỉ hiển thị 20 bài làm mới nhất dù số tổng lượt có thể lớn hơn.
- **Hành động:** bắt đầu lượt mới; lượt chưa nộp **Tiếp tục** đúng `attemptId`; lượt đã nộp **Xem kết quả**. `courseId` trong URL giữ lối quay về khóa học.
- **Trạng thái:** ID sai, tải/lỗi/thử lại/trống, backend đang chốt lượt hết hạn, tiếp tục lượt không còn hợp lệ. [Nguồn](../../src/features/user/exams/history/pages/exam-history.tsx), [HistoryTable](../../src/features/user/exams/history/_components/history-table.tsx).

### `/exams/:id/attempts/:attemptId` · Kết quả bài thi · cần đăng nhập

- **Dữ liệu:** tên đề, điểm/tối đa, đạt/chưa đạt, thời gian làm, số đúng/sai/bỏ qua, mã chứng chỉ nếu backend trả về.
- **Hành động:** làm lại, xem chi tiết từng câu khi có dữ liệu, về danh mục đề; nếu có `courseId`, về khóa học và khi có mã chứng chỉ có nút tới danh sách chứng chỉ.
- **Trạng thái:** ID sai, tải/lỗi/thử lại, kết quả không thuộc đề, thiếu dữ liệu câu hỏi thì chỉ xem được tóm tắt. [Nguồn](../../src/features/user/exams/result/pages/exam-result.tsx), [ResultHero](../../src/features/user/exams/result/_components/result-hero.tsx).

### `/exams/:id/attempts/:attemptId/review` · Xem đáp án · cần đăng nhập

- **Dữ liệu:** từng câu, phương án của mình và đáp án đúng, trạng thái đúng/sai/bỏ qua; bảng câu để nhảy nhanh.
- **Hành động:** câu trước/sau, chọn câu trong bảng, về kết quả hoặc danh mục đề. Link từ màn kết quả sang review hiện không giữ `courseId`, nên trở về kết quả từ review cũng mất lối về khóa học theo query này. **Trạng thái:** tải/lỗi/thử lại, kết quả chưa đủ hoặc không khớp; có thể chỉ hiện ID phương án nếu dữ liệu không có chữ đáp án. [Nguồn](../../src/features/user/exams/result/pages/exam-review.tsx), [ReviewQuestionCard](../../src/features/user/exams/result/_components/review-question-card.tsx).

### `/profile/certificates` · Chứng chỉ khóa học · cần đăng nhập

- **Dữ liệu:** danh sách thẻ gồm ảnh khóa học, tên khóa, mã chứng chỉ, ngày cấp và ngày hoàn thành nếu có. Không có bộ lọc/phân trang trên màn này.
- **Hành động:** mở dialog **Xem chứng chỉ**; PDF tải qua API có xác thực và hiển thị trong iframe; đóng dialog.
- **Trạng thái:** tải/lỗi/thử lại/trống danh sách; PDF đang tải, không có (404), dữ liệu không phải PDF hoặc iframe lỗi, thử lại. Dialog đóng khi chứng chỉ đang chọn không còn trong danh sách sau lần tải lại. UI hiện không có nút tải file PDF riêng.
- **Nguồn:** [Certificates](../../src/features/user/certificates/list/pages/certificates.tsx), [CertificateCard](../../src/features/user/certificates/list/_components/certificate-card.tsx), [PDF preview](../../src/features/user/certificates/list/_components/certificate-pdf-preview.tsx).

## Hồ sơ và chuyển vai trò khi còn là student

### `/profile/information` · Thông tin cá nhân · cần đăng nhập

- **Dữ liệu:** avatar, tên, email; form họ/tên, ngày sinh, giới tính, địa chỉ, tỉnh/phường, nghề nghiệp, trình độ. Khối tài khoản hiển thị email và số điện thoại dạng chỉ đọc.
- **Hành động:** sửa form rồi lưu khi có thay đổi; chọn ảnh đại diện để tải riêng. Đổi tỉnh đặt lại phường.
- **Trạng thái:** danh mục đang tải/lỗi, kiểm tra field, đang lưu/lỗi API, upload avatar đang xử lý qua job rồi làm mới hồ sơ. Không có form đổi email, điện thoại hoặc mật khẩu ở màn này.
- **Nguồn:** [Information](../../src/features/user/information/pages/information.tsx).

### `/profile/documents` · Giấy tờ cá nhân · cần đăng nhập

- **Dữ liệu:** danh sách loại giấy tờ yêu cầu và tiến độ; loại nào thiếu/đã tải, tên file/ngày tải, link xem nếu có URL; lịch sử giấy tờ cũ.
- **Hành động:** tải mới/thay thế file, mở file, xác nhận xóa. Chấp nhận JPG/JPEG/PNG/WEBP/BMP/PDF/DOC/DOCX tối đa 20 MB.
- **Trạng thái:** chưa có yêu cầu, chưa có file, sai loại/quá dung lượng, upload đang xử lý/hoàn tất/thất bại/quá thời gian chờ, lỗi tải danh sách hoặc xóa. [Nguồn](../../src/features/user/documents/pages/documents.tsx).

### `/profile/instructor-application` · Nộp đơn instructor khi còn là student · cần đăng nhập

- **Dữ liệu:** mức đầy đủ thông tin cá nhân, số loại giấy tờ đã có/tổng yêu cầu; danh sách đơn Pending/Approved/Denied với tên đơn, ngày nộp và ghi chú từ chối nếu có.
- **Hành động:** tới thông tin/giấy tờ để bổ sung, mở xác nhận và nộp đơn. UI khóa nộp khi đang có đơn Pending/Approved hoặc đã có 3 đơn.
- **Trạng thái:** tải/lỗi dữ liệu/thử lại, đang nộp/lỗi backend. Các chỉ số hồ sơ/giấy tờ là hướng dẫn chuẩn bị; backend mới quyết định cuối cùng việc nộp có hợp lệ. Sau khi đã mang vai trò Instructor, trang chuyển tới panel ngoài phạm vi audit.
- **Nguồn:** [Application](../../src/features/user/instructor-application/pages/instructor-application.tsx).

## Tương tác nhúng trong trang chi tiết

| Thành phần                   | Dữ liệu và thao tác                                                                                                                                                       | Trạng thái/điều kiện                                                                                           | Nguồn                                                                                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bình luận khóa học           | Nội dung, tác giả, thời điểm, trả lời theo luồng; gửi bình luận gốc/trả lời, xem/ẩn trả lời, sửa/xóa bình luận của mình, phân trang. Không gửi điểm sao từ form khóa học. | Khách đọc được; ghi cần đăng nhập. Có tải/trống/lỗi/thử lại và pending ghi; backend kiểm tra quyền/trạng thái. | [CourseComments](../../src/features/course/detail/_components/course-comments.tsx)                                                                                                           |
| Bình luận và đánh giá đề thi | Cùng thao tác bình luận; form gốc có chọn sao khi đã sở hữu và chưa có điểm đánh giá trước đó; chi tiết đề hiển thị điểm trung bình, số lượt và phân bố sao.              | Không thể suy ra sửa điểm sao từ sửa bình luận; điểm đánh giá chỉ được lấy một lần theo UI.                    | [ExamComments](../../src/features/common/exams/_components/exam-comments/exam-comments.tsx), [ExamRatingSummary](../../src/features/common/exams/detail/_components/exam-rating-summary.tsx) |

## Checklist trạng thái chung cho thiết kế

- **Điều hướng:** khách, đang khôi phục phiên, đã đăng nhập; `returnUrl`, đổi ngôn ngữ, 404/deep link, đăng xuất.
- **Dữ liệu:** skeleton, rỗng thực sự, không khớp tìm kiếm, lỗi/thử lại; trường null hoặc ảnh/file không tải được.
- **Ghi dữ liệu:** nút đang gửi/chặn bấm lặp, lỗi field/API, toast thành công/lỗi, dialog xác nhận, trạng thái xử lý bất đồng bộ.
- **Bề mặt cần chỗ thao tác trên mobile:** drawer tìm kiếm/menu, bộ lọc, form dài, đề cương, video/PDF, giỏ và QR, bảng câu hỏi/lịch sử, chuông thông báo.
