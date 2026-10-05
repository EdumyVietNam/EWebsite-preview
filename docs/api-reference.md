# API reference

## Phạm vi và cách đọc

Catalog này phản ánh API objects đã khai báo trong `src/entities/apis` sau lần
audit bốn backend modules. Các controller nội bộ, webhook, test và controller đã
comment toàn bộ không thuộc catalog ứng dụng. Snapshot audit lịch sử ghi nhận
39 controllers, 223 endpoints; bảng dưới là số liệu của snapshot, không phải
thống kê mọi method hiện tại. Global Search được xác minh riêng trong mục
`SearchController` bên dưới.

| Module | Controllers | Methods | Base URL env |
| --- | ---: | ---: | --- |
| Authentication | 4 | 24 | `VITE_AUTH_API_BASE_URL` |
| Course Management | 12 | 77 | `VITE_COURSE_API_BASE_URL` |
| Payment | 3 | 14 | `VITE_PAYMENT_API_BASE_URL` |
| System Management | 20 | 108 | `VITE_SYSTEM_API_BASE_URL` |

Mỗi row dùng format `HTTP_VERB frontendMethod -> route`. Route được nối vào base
URL của module. Request/response signature chi tiết nằm ngay trong API file và
được TypeScript export qua `@/entities`.

Trong component/feature, ưu tiên companion options factory ở
`src/entities/queries/<module>/<controller>.query.ts`, không gọi API object trực
tiếp nếu dữ liệu cần cache/invalidation.

## Authentication module

### AuthController — `authApi`

File: `src/entities/apis/authen-module/auth.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `register` | `POST /api/v2/Auth/Register` | Auth lifecycle; không refresh khi 401 |
| `createAccount` | `POST /api/v2/Auth/CreateAccount` | Admin-only; tạo tài khoản chưa active |
| `login` | `POST /api/v2/Auth/Login` | Feature lưu token sau success |
| `getProfile` | `GET /api/v2/Auth/GetProfile?userId=...` | Query profile |
| `forgotPassword` | `POST /api/v2/Auth/ForgotPassword` | Auth lifecycle |
| `resetPassword` | `POST /api/v2/Auth/ResetPassword` | Auth lifecycle |

| `activate` | `POST /api/v2/Auth/Active?token=...` | Auth lifecycle |
| `refreshToken` | `POST /api/v2/Auth/RefrestToken` | Backend spelling là `RefrestToken` |
| `logout` | `POST /api/v2/Auth/Logout/:userId` | Auth lifecycle |
| `changePassword` | `POST /api/v2/Auth/ChangePassword` | Protected request thông thường |

`forgotPassword` nhận `{ email }` và trả `204` kể cả khi email không tồn tại.
`resetPassword` nhận `{ token, newPassword }`, thành công trả `204`; token sai,
hết hạn hoặc mật khẩu không đạt chính sách trả `400`. FE dùng base URL auth
`/authen-module`; hai endpoint không yêu cầu phiên đăng nhập và không tự refresh
token khi lỗi `401`.

Companion: `authQueryOptions`, `authMutationOptions`.

### GoogleController — `googleApi`

File: `src/entities/apis/authen-module/google.api.ts`

| Method | Endpoint |
| --- | --- |
| `getAuthUrl` | `GET /api/v2/Google/GetGoogleAuthUrl?redirectUri=...` |
| `login` | `POST /api/v2/Google/web/Login` |

Companion: `googleMutationOptions`. Hai request thuộc auth lifecycle, không tự
refresh token khi nhận 401.

### PermissionController — `permissionApi`

File: `src/entities/apis/authen-module/permission.api.ts`

| Method | Endpoint |
| --- | --- |
| `listRoles` | `GET /api/v2/Permission` |
| `createRole` | `POST /api/v2/Permission` |
| `updateRole` | `PUT /api/v2/Permission` |
| `deleteRole` | `DELETE /api/v2/Permission/:id` |
| `grantRole` | `POST /api/v2/Permission/users/:userId/roles/:roleId` |
| `grantRoles` | `POST /api/v2/Permission/users/:userId/roles` |
| `revokeRole` | `DELETE /api/v2/Permission/users/:userId/roles/:roleId` |
| `confirmInstructor` | `POST /api/v2/Permission/ConfirmInstructor/:instructorRequestId` |
| `rejectInstructor` | `POST /api/v2/Permission/RejectInstructor/:instructorRequestId` |

Companion: `permissionQueryOptions`, `permissionMutationOptions`.

### UserController — `userApi`

File: `src/entities/apis/authen-module/user.api.ts`

| Method | Endpoint | Cảnh báo |
| --- | --- | --- |
| `pagination` | `POST /api/v2/User/Pagingnation` | Backend spelling; response entity có sensitive identity fields |
| `update` | `PUT /api/v2/User/:userId` | Admin-only; trả `204` |
| `hardDelete` | `DELETE /api/v2/User/:userId` | Admin-only, xóa vĩnh viễn; không expose trên UI mặc định |

Companion: `userQueryOptions`, `userMutationOptions`. Không dùng response phân
trang trên production UI trước khi backend chuyển sang safe user DTO.

## Course Management module

### SearchController — `searchApi`

File: `src/entities/apis/course-module/search.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `search` | `GET /api/v2/Search?keyword=...` | Public Global Search Course + Exam; tối đa 10 kết quả tổng |

Gateway route là `/course-module/api/v2/Search`. Request dùng Axios `params`
và nhận `ApiCallOptions.signal`. Payload sau unwrap là
`GlobalSearchResponse`: `{ id: number; type: 0 | 1; title: string; thumbnailUrl: string | null }[]`.
`GlobalSearchResultType.Course = 0`, `Exam = 1`; không chuyển discriminator sang string.
Backend sở hữu normalize, visibility, ordering và giới hạn tổng; frontend không chia quota/slice.

Companion: `searchQueryOptions.search({ keyword })`, key từ
`courseQueryKeys.globalSearch`. Keyword được trim; query rỗng disabled,
`staleTime: 0`, `gcTime: 60_000`, lỗi dùng retry thủ công.

### CertificateController — `certificateApi`

File: `src/entities/apis/course-module/certificate.api.ts`

| Method | Endpoint |
| --- | --- |
| `generate` | `POST /api/v2/Certificate/Generate` |
| `getMine` | `GET /api/v2/Certificate/MyCertificates` |
| `getMyCourseCertificates` | `GET /api/v2/Certificate/MyCourseCertificates` |
| `getMyCourseCertificatePdf` | `GET /api/v2/Certificate/MyCourseCertificates/:id/Pdf` |
| `getById` | `GET /api/v2/Certificate/:id` |
| `verify` | `GET /api/v2/Certificate/Verify/:number` |
| `delete` | `DELETE /api/v2/Certificate/:id` |

Companion: `certificateQueryOptions`, `certificateMutationOptions`.

User Profile certificates use `getMyCourseCertificates(options?)`, returning the
unwrapped `MyCourseCertificateResponse[]`: `id`, `courseId`, `courseTitle`,
`thumbnailUrl: string | null`, `examId: number | null`, `certificateNumber`,
`issuedAt: ISODateString`, `completedAt: ISODateString | null`. Empty is `[]`.
Both new endpoints require JWT; neither accepts userId/courseId/storage URL.
The private list query key includes session user identity for cache isolation,
which is never sent to the backend. It inherits provider stale/retry defaults.

PDF download uses the existing Course Axios client with `responseType: blob`
and AbortSignal. Success is binary `application/pdf`, outside the JSON envelope,
with `Cache-Control: private, no-store`. The download mutation has retry disabled
and `gcTime: 0`; UI resets its observer and owns a short-lived Blob URL. Never
iframe the authenticated endpoint or a public storage URL directly.
404 means missing/ineligible/foreign certificate or unavailable file; 500/network
uses compact ApiErrorState and explicit retry. No optimistic removal on PDF 404:
the backend list deliberately does not check storage for each record.

### CourseCommentController — `courseCommentApi`

File: `src/entities/apis/course-module/course-comment.api.ts`

| Method | Endpoint |
| --- | --- |
| `create` | `POST /api/v2/CourseComment` |
| `pagination` | `POST /api/v2/CourseComment/Pagination` |
| `getById` | `GET /api/v2/CourseComment/:id` |
| `update` | `PUT /api/v2/CourseComment/:id` |
| `delete` | `DELETE /api/v2/CourseComment/:id` |
| `getReplies` | `POST /api/v2/CourseComment/:id/Replies` |

Companion: `courseCommentQueryOptions`, `courseCommentMutationOptions`.

### CourseProgressController — `courseProgressApi`

File: `src/entities/apis/course-module/course-progress.api.ts`

| Method | Endpoint |
| --- | --- |
| `getByCourse` | `GET /api/v2/CourseProgress/:courseId` |
| `completeSection` | `PUT /api/v2/CourseProgress/:courseId/section/:sectionId/complete` |
| `getMine` | `GET /api/v2/CourseProgress/my` |

Companion: `courseProgressQueryOptions`, `courseProgressMutationOptions`.

Progress is scoped to an Active enrollment. `getByCourse` returns `completedSectionIds`
from personal section completions; the legacy `progress` percentage remains a floor
for enrollments created before this tracking was added. Completing a section is
idempotent and affects only the current user.

### CourseController — `courseApi`

File: `src/entities/apis/course-module/course.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `create` | `POST /api/v2/Course` | Command. BE tự suy `CourseVM.hasCertificate` từ `CourseTypeId` (id loại chứng chỉ, xem `CertificateCourseTypeIds`) — client không truyền |
| `addToCart` | `POST /api/v2/Course/AddToCart/:courseId` | Invalidates enrollments. Course list reuses this for both the icon-only add-to-cart button (stays on list) and Buy now (redirects to `/cart?focus=course:<id>` so cart pre-selects only that course) |
| `getActive` | `GET /api/v2/Course` | Active list |
| `pagination` | `POST /api/v2/Course/Pagination` | General paging |
| `instructorPagination` | `POST /api/v2/Course/InstructorCoursePagination` | Instructor list |
| `ownCoursesPagination` | `POST /api/v2/Course/OwnCoursesPagination` | Khóa chưa xóa có ghi danh Active của user hiện tại, kể cả khi đã lưu trữ/ngừng xuất bản |
| `getById` | `GET /api/v2/Course/:id` | Công khai khi Published/Active; user có ghi danh Active xem được khóa chưa xóa ở mọi trạng thái. `enrolledAt` chỉ có khi đã ghi danh. URL tài liệu trong `sections[].lessons[].resources` chỉ có với người đã ghi danh Active hoặc người quản lý khóa |
| `delete` | `DELETE /api/v2/Course/:id` | Command |
| `disable` | `DELETE /api/v2/Course/Disable/:id` | Route tương đối, dùng prefix chuẩn của course module |
| `update` | `PUT /api/v2/Course/Update` | ID nằm trong payload. Đổi `CourseTypeId` khi Draft suy lại `hasCertificate`; khóa chứng chỉ thiếu đề thi thì readiness chặn gửi duyệt |
| `changeStatus` | `PUT /api/v2/Course/ChangeStatus` | ID/status nằm trong payload |
| `uploadVideo` | `POST /api/v2/Course/UploadVideo/:lessonId` | Multipart; optional `encoderPreset` query |
| `uploadThumbnail` | `POST /api/v2/Course/UploadThumbnail/:courseId` | Multipart |
| `uploadDocument` | `POST /api/v2/Course/UploadDocument/:lessonId` | Multipart; optional `documentTypeId` query |
| `reviewPagination` | `POST /api/v2/Course/ReviewPagination` | Admin/maintainer; `businessStatus` null = tất cả, `creatorId` exact match, `status` GeneralStatus optional, `sortBy` title/createdAt/submittedAt + `isDescending`, `keyword` match Title + tên người tạo (FullName/UserName/Email, normalize dùng chung) |
| `getReviewById` | `GET /api/v2/Course/Review/:id` | Admin/maintainer detail, không check sở hữu; kèm `creatorName` (=instructorName), `sectionCount/lessonCount`, `attachedExams[]` (tối đa 20: id/title/lessonId/lessonName/businessStatus/totalQuestions) |
| `approve` | `POST /api/v2/Course/Approve/:id` | Admin/maintainer |
| `reject` | `POST /api/v2/Course/Reject/:id` body `{ note }` | Admin/maintainer, về Draft |
| `setActivation` | `PUT /api/v2/Course/Activation/:id` body `{ isActive }` | Admin/maintainer |
| `getCreators` | `GET /api/v2/Course/Creators?keyword=...&take=...` | Admin/maintainer; distinct người thực sự có course, kèm tên+email (label `Tên (email)`), keyword normalize, take mặc định 50 tối đa 200 |

Companion: `courseQueryOptions`, `courseMutationOptions`. Admin dùng
`courseQueryOptions.reviewPagination/getReviewById/creators` và
`courseMutationOptions.approve/reject/setActivation` với key
`courseQueryKeys.adminCourseReviewList/adminCourseReviewDetail/adminCourseCreators`.

### EnrollmentController — `enrollmentApi`

File: `src/entities/apis/course-module/enrollment.api.ts`

| Method | Endpoint |
| --- | --- |
| `getCart` | `GET /api/v2/Enrollment?voucherCode=...` |
| `removeCartItem` | `DELETE /api/v2/Enrollment/Cart/:itemType/:itemId` |

Companion: `enrollmentQueryOptions`, `enrollmentMutationOptions`. `itemType`
dùng enum số `OrderItemType` (`Course = 0`, `Exam = 1`).

### ExamAttemptController — `examAttemptApi`

File: `src/entities/apis/course-module/exam-attempt.api.ts`

| Method | Endpoint |
| --- | --- |
| `getById` | `GET /api/v2/ExamAttempt/:id` |
| `getResult` | `GET /api/v2/ExamAttempt/:id/Result → ExamResultVM` (đọc lại full kết quả: điểm, `passed`, đúng/sai từng câu; chỉ chủ attempt hoặc Admin; chưa nộp → `400`, sai chủ → `403`) |
| `pagination` | `POST /api/v2/ExamAttempt/Pagination?examId=...&userId=...` | Yêu cầu đăng nhập. Mặc định lọc theo `currentUserId`; truyền `userId` người khác → `403 access_denied` (Admin hoặc Instructor là creator đề được xem hết). Khi đọc kèm `examId`, BE tự chốt (chấm + nộp) các lượt dở đã quá `StartAt + Duration` rồi mới phân trang, và giữ tối đa 20 bản ghi / user / exam (xóa mềm bản đã nộp cũ nhất). Trang Lịch sử FE ghi chú cap-20 này |
| `count` | `GET /api/v2/ExamAttempt/Count?examId=...&userId=... → { total }` | Pure read, không chấm/không ghi. Đếm mọi dòng `(user, exam)` **kể cả đã xóa mềm** nên là tổng số lượt từng làm thật; trang Detail FE đọc số này cho `Lượt đã làm`. Cùng gate `userId`/`403` như `pagination`; `examId <= 0` → `400` |
| `saveProgress` | `PUT /api/v2/ExamAttempt/:id/answers` | Lưu nháp đáp án (upsert theo `AttemptId+QuestionId`, `selectedOptionId: null` = bỏ chọn). Chỉ chủ attempt chưa nộp; sai chủ → `403`, đã nộp → `400`. Nhẹ, gọi được nhiều lần (FE debounce + beacon khi thoát). Trang `take` hiện dialog xác nhận khi bấm nút Thoát trên UI; bấm nút Back trình duyệt, tắt tab hoặc reload tự động lưu nháp qua beacon mà không cản trở người dùng; reload khôi phục bài thi nếu còn hạn |
| `delete` | `DELETE /api/v2/ExamAttempt/:id` (chỉ dùng khi user chủ động Hủy bài; đã nộp thì không gọi) |

Companion: `examAttemptQueryOptions`, `examAttemptMutationOptions`.
Trang kết quả FE ưu tiên `ExamResultVM` forward sau khi nộp, thiếu thì gọi
`getResult` nên lịch sử/reload/deep-link đều full palette + review.

### ExamCommentController — `examCommentApi`

File: `src/entities/apis/course-module/exam-comment.api.ts`

| Method | Endpoint |
| --- | --- |
| `create` | `POST /api/v2/ExamComment` (`rating?` 1–5, root only; reply bị ép `null`; đã có rating ở comment khác → `400 rating_already_submitted`) |
| `update` | `PUT /api/v2/ExamComment/:id` (`rating?`; reply gửi rating → `400 rating_not_allowed_for_reply`) |
| `delete` | `DELETE /api/v2/ExamComment/:id` |
| `getByExam` | `GET /api/v2/ExamComment/GetByExam?examId=...` |
| `pagination` | `POST /api/v2/ExamComment/Pagination` (filter `rating?` 1–5, sai range → `400`) |
| `getById` | `GET /api/v2/ExamComment/:id` |
| `getByUser` | `GET /api/v2/ExamComment/GetByUser?userId=...&examId=...` |

Companion: `examCommentQueryOptions`, `examCommentMutationOptions`.
`ExamCommentVM` trả thêm `rating: number|null` và `replyCount: number`.
Gửi `rating` khi chưa enroll (standalone → `ExamEnrollments`, gắn course/lesson
→ `Enrollments` theo `CourseId`) trả `403 exam_not_enrolled`; comment text
thuần không check enroll. FE gate form `Rate` theo `isOwned` nhưng đó chỉ là
hàng rào UX, BE mới là authoritative.

### ExamController — `examApi`

File: `src/entities/apis/course-module/exam.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `create` | `POST /api/v2/Exam` | Command |
| `addToCart` | `POST /api/v2/Exam/AddToCart/:examId` | Invalidates enrollments. Exam list reuses this for both the icon-only add-to-cart button (stays on list) and Buy now (redirects to `/cart?focus=exam:<id>` so cart pre-selects only that exam). BE already rejects course-attached, unpublished and own exams |
| `downloadTemplate` | `GET /api/v2/Exam/DownloadTemplate` | Blob |
| `getActive` | `GET /api/v2/Exam/GetActive` | Active list |
| `getById` | `GET /api/v2/Exam/:id` | Đề lẻ công khai khi Published/Active; đề gắn course chỉ cho Admin/chủ đề/user đã ghi danh Active khóa học đó. `enrolledAt` theo `ExamEnrollments` (đề lẻ) hoặc `Enrollments` (đề gắn course); không trả câu hỏi/đáp án |
| `getByCourse` | `GET /api/v2/Exam/ByCourse/:courseId` | Đề thi duy nhất của khóa học (1 course - 1 exam: trực tiếp `CourseId` hoặc gián tiếp `Lesson.Section`). Yêu cầu đăng nhập; chủ khóa/Admin hoặc user ghi danh Active, chưa mua/chưa có đề → `404`. Không phân trang, không kèm câu hỏi |
| `importQuestions` | `POST /api/v2/Exam/ImportQuestions` | Multipart |
| `pagination` | `POST /api/v2/Exam/Pagination` | Paging, chỉ đề lẻ Published/Active |
| `instructorPagination` | `POST /api/v2/Exam/InstuctorPagination` | Giữ nguyên lỗi chính tả `Instuctor` của BE. Trả cả đề lẻ + đề gắn course do instructor tạo, kèm `courseTitle` để hiện pill |
| `ownExamsPagination` | `POST /api/v2/Exam/OwnExamsPagination` | Đề thi chưa xóa có ghi danh Active của user hiện tại; yêu cầu đăng nhập, không yêu cầu role Instructor |
| `createPaper` | `POST /api/v2/Exam/CreatePaper/:examId` body `{ isNew?, attemptId? }` | Yêu cầu đăng nhập + ghi danh Active (standalone → `ExamEnrollments`, gắn course/lesson → `Enrollments` theo `CourseId`); Admin/tác giả qua. Đề gắn course thêm gate `Progress >= 100`, chưa xong → `403 course_not_completed`. Chưa mua → `403 exam_not_enrolled/course_not_enrolled`. `isNew` null/true (Bắt đầu, FE cũ không body cũng vào nhánh này) → luôn tạo attempt mới, giữ open cũ để resume sau; `isNew: false + attemptId` (Tiếp tục từ lịch sử) → resume đúng attempt kèm nháp (`selectedOptionId`), hết hạn → server tự nộp theo nháp rồi trả `410 exam_attempt_expired`, sai chủ → `403`, đã nộp → `400`, không thấy → `404`. Mở đề mới `1 req/60s/user/exam` → `429` (tiếp tục bài cũ `isNew: false` không giới hạn). `duration <= 0` → `400` |
| `submit` | `POST /api/v2/Exam/SubmitExam/:attemptId` | Yêu cầu đăng nhập + cùng gate ghi danh + `Progress >= 100` (đề gắn course) như `createPaper` + check `attempt.UserId`; chưa mua/sai chủ/chưa xong → `403`. Single-choice: DB unique 1 dòng/`(AttemptId,QuestionId)`, body quá 1 option/câu → `400`; đã nộp → `409 exam_attempt_already_submitted` (kể cả request thua race autosubmit: timer/manual/history-settle cùng lúc, bên thua nhận `409` rồi FE mở trang kết quả, không còn `500` `23505`). Đạt + `Progress >= 100` → auto-cấp cert, set `Enrollment.IsCertificateIssued=true` |
| `delete` | `DELETE /api/v2/Exam/:id` | Command |
| `update` | `PUT /api/v2/Exam/:id` | Command |
| `changeStatus` | `PUT /api/v2/Exam/ChangeStatus` | Command |
| `disable` | `PUT /api/v2/Exam/Disable/:id` | Exam disable route hợp lệ |
| `downloadDocxTemplate` | `GET /api/v2/Exam/DownloadDocxTemplate` | Blob |
| `importQuestionsFromWord` | `POST /api/v2/Exam/ImportQuestionFromWordTemplate/:examId` | Multipart |
| `reviewPagination` | `POST /api/v2/Exam/ReviewPagination` | Admin/maintainer; `businessStatus` null = tất cả, `creatorId` exact match, `courseId` optional, `includeAttached=true` gồm đề gắn course (mặc định chỉ đề lẻ), `status` optional, `sortBy` title/createdAt/submittedAt, `keyword` match Title + tên người tạo (normalize dùng chung); list nhẹ không kèm questions; kèm `creatorName/courseName/lessonName` |
| `getReviewById` | `GET /api/v2/Exam/Review/:id` | Admin/maintainer detail full questions; kèm `creatorName/courseName/lessonName` (null khi chưa gắn) |
| `approve` | `POST /api/v2/Exam/Approve/:id` | Admin/maintainer, chỉ đề lẻ |
| `reject` | `POST /api/v2/Exam/Reject/:id` body `{ note }` | Admin/maintainer, chỉ đề lẻ |
| `setActivation` | `PUT /api/v2/Exam/Activation/:id` body `{ isActive }` | Admin/maintainer |
| `getCreators` | `GET /api/v2/Exam/Creators?keyword=...&take=...` | Admin/maintainer; distinct người thực sự có exam, kèm tên+email, keyword normalize, take mặc định 50 tối đa 200 |

Companion: `examQueryOptions`, `examMutationOptions`. Admin dùng
`examQueryOptions.reviewPagination/getReviewById/creators` và
`examMutationOptions.approve/reject/setActivation` với key
`courseQueryKeys.adminExamReviewList/adminExamReviewDetail/adminExamCreators`.
`ExamVM` enrich `averageRating: number|null`, `totalReviews: number` và
`ratingDistribution: {stars1..stars5}` trong `Pagination`, `GetActive` và `getById`.
`ExamVM` enrich `instructorName: string|null`, `instructorAvatarUrl: string|null`
(join `CreatorId` → user, đúng pattern `CourseVM`) trên mọi endpoint trả `ExamVM`
(`Pagination`, `GetActive`, `getById`, `Instructor`, `Review`, `*Pagination`,
create/approve/archive); exam card render hàng instructor như course card,
null → fallback tên chung + avatar initials.
`ExamVM` enrich `courseTitle: string|null` (join `CourseId` → `Course.Title`,
null khi đề lẻ) trên `InstructorPagination`, `Instructor/:id`, `ByCourse/:courseId`,
create/update để panel hiện pill `Đề lẻ / Khóa: {title}`.
Tạo đề gắn course: `POST /Exam { courseId, ... }` verify course tồn tại + cùng creator/Admin
+ `Lesson.Section.CourseId == CourseId` + mỗi course tối đa 1 đề; giá đề ăn theo giá course
(FE disabled ô giá). FE nhúng `ExamBasicForm` inline trong builder khóa chứng chỉ
(không chuyển trang), `lessonId` luôn null nên tạo trước/sau chương đều được.
Duyệt chung: đề gắn course không `SubmitForReview/Approve/Reject` lẻ (400 hướng về
duyệt course); `Course Readiness` cộng thêm check đề, `Course Approve` cascade
`Published` đề đủ điều kiện cùng transaction. Đề lẻ giữ flow duyệt riêng.
Trang detail/learn của course đọc `GET ByCourse/:courseId` khi `isOwned`, nút thi
disabled khi `progress < 100` (BE chặn `403 course_not_completed`).
Trang detail FE đọc trực tiếp theo ID và nhận `enrolledAt` khi đã ghi danh.
Trang detail FE hiển thị khối Đánh giá (điểm TB + bars 1–5) và form `Rate`
chỉ khi đã enroll; từng bình luận hiện sao của người viết khi có.

`InstuctorPagination` yêu cầu role Instructor và lọc theo `CreatorId`.
`OwnExamsPagination` yêu cầu đăng nhập và lọc theo ghi danh Active.
Đề không Published/Active vẫn xem được chi tiết nếu đã ghi danh nhưng không thể tạo bài làm mới.
`Exam/Pagination`, `GetActive`, `GetById` giữ public (`[AllowAnonymous]`) cho khách vãng lai;
`Exam/CreatePaper`, `SubmitExam` và `ExamAttempt/Pagination` yêu cầu đăng nhập + gate ghi danh/chủ attempt.
FE `take` dùng `?attemptId=` để phân biệt Bắt đầu (`isNew: true`) và Tiếp tục (`isNew: false + attemptId`); sau Start, page `replace` URL với `attemptId` mới và seed cache Continue để reload/forward resume đúng bài mà không tốn thêm POST (né rate-limit). Thoát/back/tắt-tab chỉ beacon lưu nháp, không gọi `createPaper`. `410` hết giờ về lịch sử, Continue `400/404` (đã nộp nơi khác/không còn) toast rồi về lịch sử, `429` chờ hết window 60s.

### JobController — `jobApi`

File: `src/entities/apis/course-module/job.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `trackingProgress` | `GET /api/v2/Job/TrackingProgress/:jobId` | Poll 3 giây đến terminal state |

Companion: `jobQueryOptions`.

### LessonController — `lessonApi`

File: `src/entities/apis/course-module/lesson.api.ts`

| Method | Endpoint |
| --- | --- |
| `getBySection` | `GET /api/v2/Lesson?sectionId=...` — yêu cầu đăng nhập; chỉ metadata bài Published/Active |
| `getById` | `GET /api/v2/Lesson/:id` — yêu cầu đăng nhập; nội dung video/article/tài liệu chỉ trả về cho người ghi danh Active, giảng viên sở hữu hoặc admin |
| `create` | `POST /api/v2/Lesson` |
| `update` | `PUT /api/v2/Lesson/:id` |
| `changeStatus` | `PUT /api/v2/Lesson/ChangeStatus` |
| `delete` | `DELETE /api/v2/Lesson/:id` |

Companion: `lessonQueryOptions`, `lessonMutationOptions`.

### QuestionController — `questionApi`

File: `src/entities/apis/course-module/question.api.ts`

| Method | Endpoint |
| --- | --- |
| `create` | `POST /api/v2/Question` |
| `createOrUpdate` | `POST /api/v2/Question/CreateOrUpdate` |
| `getActive` | `GET /api/v2/Question` |
| `pagination` | `POST /api/v2/Question/Pagination` |
| `getById` | `GET /api/v2/Question/:id` |
| `update` | `PUT /api/v2/Question/:id` |
| `delete` | `DELETE /api/v2/Question/:id` |

Companion: `questionQueryOptions`, `questionMutationOptions`.

### SectionController — `sectionApi`

File: `src/entities/apis/course-module/section.api.ts`

| Method | Endpoint |
| --- | --- |
| `create` | `POST /api/v2/Section` |
| `getActive` | `GET /api/v2/Section` |
| `pagination` | `POST /api/v2/Section/Pagination` |
| `getById` | `GET /api/v2/Section/:id` |
| `update` | `PUT /api/v2/Section/:id` |
| `changeStatus` | `PUT /api/v2/Section/ChangeStatus` |
| `delete` | `DELETE /api/v2/Section/:id` |

Companion: `sectionQueryOptions`, `sectionMutationOptions`.

## Payment module

### PaymentOrderController — `paymentOrderApi`

File: `src/entities/apis/payment-module/payment-order.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `create` | `POST /api/v2/PaymentOrder/create` | Invalidates order/enrollment dependencies |
| `history` | `GET /api/v2/PaymentOrder/history?pageNumber=&pageSize=` | Danh sách đơn của user hiện tại, có bản chụp sản phẩm; page size 1–100 |
| `getByCode` | `GET /api/v2/PaymentOrder/GetOrderByCode/:code` | Order detail |
| `getStatus` | `GET /api/v2/PaymentOrder/GetPaymentOrderStatus/:code` | Chỉ chủ đơn được xem; poll 3 giây khi Pending |

Companion: `paymentOrderQueryOptions`, `paymentOrderMutationOptions`.
`history` trả `pageNumber`, `totalRecords`, `records` sau global envelope. Mỗi record gồm mã đơn, khoản tiền, trạng thái chuỗi, thời gian, `itemsComplete` và `items` (`itemType` 0 Course/1 Exam, `itemId`, `title`). `Pending` quá hạn được trả thành `Expired` để hiển thị; đơn cũ có thể thiếu sản phẩm và có `itemsComplete: false`.

### AdminReportController — `adminReportApi`

File: `src/entities/apis/payment-module/admin-report.api.ts`

| Method | Endpoint |
| --- | --- |
| `getPlatformSummary` | `GET /api/v2/AdminReport/platform-summary` |
| `getRevenueByInstructor` | `GET /api/v2/AdminReport/revenue-by-instructor` |
| `getRevenueByCourse` | `GET /api/v2/AdminReport/revenue-by-course` |
| `getRevenueByExam` | `GET /api/v2/AdminReport/revenue-by-exam` |
| `getRevenueByPeriod` | `GET /api/v2/AdminReport/revenue-by-period` |
| `getTopProducts` | `GET /api/v2/AdminReport/top-products` |

Tất cả endpoint yêu cầu policy `AdminOrMaintainer`. Companion:
`adminReportQueryOptions`.

### InstructorReportController — `instructorReportApi`

File: `src/entities/apis/payment-module/instructor-report.api.ts`

| Method | Endpoint |
| --- | --- |
| `getRevenueSummary` | `GET /api/v2/InstructorReport/revenue-summary` |
| `getRevenueByCourse` | `GET /api/v2/InstructorReport/revenue-by-course` |
| `getRevenueByExam` | `GET /api/v2/InstructorReport/revenue-by-exam` |
| `getRevenueByPeriod` | `GET /api/v2/InstructorReport/revenue-by-period` |

Tất cả endpoint yêu cầu policy `InstructorOnly`. Companion:
`instructorReportQueryOptions`.

## System Management module

### Catalog controllers

Mười hai catalog controllers dùng chung pattern sáu endpoint:

```text
GET    <root>                 -> getActive
POST   <root>/Pagination      -> pagination
GET    <root>/:id             -> getById
POST   <root>                 -> create
PUT    <root>/:id             -> update
DELETE <root>/:id             -> delete
```

| API object | Root route | API/query file base |
| --- | --- | --- |
| `catCourseTypeApi` | `/api/v2/CatCourseType` | `cat-course-type` |
| `catDocumentTypeApi` | `/api/v2/CatDocumentType` | `cat-document-type` |
| `catExamCategoryApi` | `/api/v2/CatExamCategory` | `cat-exam-category` |
| `catGradingRuleApi` | `/api/v2/GradingRule` | `cat-grading-rule` |
| `catInstructorApplicationRequirementApi` | `/api/v2/CatInstructorApplicationRequirement` | `cat-instructor-application-requirement` |
| `catLevelApi` | `/api/v2/CatLevel` | `cat-level` |
| `catNotificationTypeApi` | `/api/v2/CatNotificationType` | `cat-notification-type` |
| `catOccupationApi` | `/api/v2/Occupation` | `cat-occupation` |
| `catProvinceApi` | `/api/v2/CatProvince` | `cat-province` |
| `catSubjectCategoryApi` | `/api/v2/CatSubjectCategory` | `cat-subject-category` |
| `catTagApi` | `/api/v2/CatTag` | `cat-tag` |
| `catVoucherTypeApi` | `/api/v2/CatVoucherType` | `cat-voucher-type` |

Mỗi API có `*QueryOptions` và `*MutationOptions` tương ứng. Mutation create,
update, delete invalidate catalog list/detail phù hợp.
Riêng `catProvinceApi` có thêm `POST /api/v2/CatProvince/Seed`; mutation seed
invalidate toàn bộ cache province sau khi hoàn tất.
Riêng `CatLevel`: `GET` danh sách cho phép anonymous; phân trang, xem chi tiết
và các thao tác ghi yêu cầu Admin/Maintainer.

### InstructorRequestController — `instructorRequestApi`

File: `src/entities/apis/system-module/instructor-request.api.ts`

| Method | Endpoint | Quyền |
| --- | --- | --- |
| `getActive` | `GET /api/v2/InstructorRequest` | Admin/Maintainer |
| `pagination` | `POST /api/v2/InstructorRequest/Pagination` | Admin/Maintainer |
| `getById` | `GET /api/v2/InstructorRequest/:id` | Chủ đơn hoặc Admin/Maintainer |
| `create` | `POST /api/v2/InstructorRequest` | Người dùng đăng nhập |
| `update` | `PUT /api/v2/InstructorRequest/:id` | Chủ đơn hoặc Admin/Maintainer, đơn chờ duyệt |
| `getGroupedByStatus` | `GET /api/v2/InstructorRequest/grouped-by-status` | Admin/Maintainer |
| `getMyGroupedByStatus` | `GET /api/v2/InstructorRequest/my/grouped-by-status` | Người dùng đăng nhập |

Companion: `instructorRequestQueryOptions`, `instructorRequestMutationOptions`.
`InstructorRequestGroupedResponse` gồm `pending`, `approved`, `denied`.
Request tạo/sửa kế thừa `BaseCreateRequest` và có `note`, nhưng controller hiện
chỉ lưu `code`, `name`, `description`; `userId`, trạng thái, metadata tạo do BE
quyết định. BE chặn đơn đang mở trùng, tối đa ba đơn mỗi user. Pagination dùng
`PagingRequest` chung nhưng hiện cố định sắp xếp theo thời gian tạo giảm dần,
không áp dụng `sortBy`/`isDescending`.

### ChatController — `chatApi`

File: `src/entities/apis/system-module/chat.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `create` | `POST /api/v2/Chat` | Create conversation |
| `pagination` | `POST /api/v2/Chat/Pagination` | Conversation paging |
| `getById` | `GET /api/v2/Chat/:id` | Conversation detail |
| `getMessages` | `GET /api/v2/Chat/:id/messages?beforeMessageId=...&pageSize=...` | Infinite cursor query |
| `sendMessage` | `POST /api/v2/Chat/:id/messages` | Invalidates conversation/messages |
| `markRead` | `PUT /api/v2/Chat/:id/read` | Invalidates read state/messages |

Companion: `chatQueryOptions`, `chatMutationOptions`.

### CourseController (System) — `systemCourseApi`

File: `src/entities/apis/system-module/course.api.ts`

| Method | Endpoint |
| --- | --- |
| `getActive` | `GET /api/v2/Course` |
| `pagination` | `POST /api/v2/Course/Pagination` |
| `getById` | `GET /api/v2/Course/:id` |
| `delete` | `DELETE /api/v2/Course/:id` |

Companion: `systemCourseQueryOptions`, `systemCourseMutationOptions`. System
response shapes có prefix `System*` và khác Course Management VM.

### ExamController (System) — `systemExamApi`

File: `src/entities/apis/system-module/exam.api.ts`

| Method | Endpoint |
| --- | --- |
| `pagination` | `POST /api/v2/Exam/Pagination` |
| `getById` | `GET /api/v2/Exam/:id` |
| `delete` | `DELETE /api/v2/Exam/:id` |

Companion: `systemExamQueryOptions`, `systemExamMutationOptions`. System response
shape khác Course Management Exam VM.

### SystemDashboardController — `systemDashboardApi`

File: `src/entities/apis/system-module/system-dashboard.api.ts`

| Method | Endpoint | Quyền |
| --- | --- | --- |
| `overview` | `GET /api/v2/SystemDashboard?period=Last30Days` | Admin/Maintainer |

`period` hỗ trợ `Last7Days`, `Last30Days`, `CurrentYear`. Response tổng hợp KPI,
chuỗi doanh thu so sánh, 5 giao dịch gần nhất, hàng đợi xử lý và phân bổ tài
khoản theo vai trò cao nhất. Companion: `systemDashboardQueryOptions`.

### ProfileController — `profileApi`

File: `src/entities/apis/system-module/profile.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `getCurrent` | `GET /api/v2/Profile` | User hiện tại, vai trò và các object tỉnh/thành, nghề nghiệp, trình độ |
| `update` | `PUT /api/v2/Profile` | Profile DTO |
| `uploadAvatar` | `PUT /api/v2/Profile/avatar` | Multipart |
| `deleteUser` | `DELETE /api/v2/Profile/:userId` | Soft-delete theo backend behavior |
| `restoreUser` | `PUT /api/v2/Profile/:userId/restore` | Restore |
| `uploadDocument` | `POST /api/v2/Profile/document` | Multipart + application type |
| `getMyDocuments` | `GET /api/v2/Profile/documents` | Current user documents |
| `deleteDocument` | `DELETE /api/v2/Profile/document/:id` | Delete document |
| `getDashboard` | `GET /api/v2/Profile/dashboard` | Số lượng và 5 khóa học/đề thi gần đây của user hiện tại |

Companion: `profileQueryOptions`, `profileMutationOptions`.

### JobController (System) — `systemJobApi`

File: `src/entities/apis/system-module/job.api.ts`

| Method | Endpoint | Ghi chú |
| --- | --- | --- |
| `trackingProgress` | `GET /api/v2/Job/TrackingProgress/:jobId` | Poll 1,5 giây đến terminal state |

Companion: `systemJobQueryOptions`.

### UserNotificationController — `userNotificationApi`

File: `src/entities/apis/system-module/user-notification.api.ts`

| Method | Endpoint |
| --- | --- |
| `pagination` | `POST /api/v2/UserNotification/Pagination` |
| `unreadCount` | `GET /api/v2/UserNotification/unread-count` |
| `getById` | `GET /api/v2/UserNotification/:notificationId` |
| `markAsRead` | `PUT /api/v2/UserNotification/read` |
| `markAllAsRead` | `PUT /api/v2/UserNotification/read-all` — không có body, trả số mục đã cập nhật |

Companion: `userNotificationQueryOptions`, `userNotificationMutationOptions`.
Web client nhận `NotificationReceived` tại `{VITE_SYSTEM_API_BASE_URL}/hubs/notification`;
chi tiết luồng hiển thị ở [Thông báo](./notifications.md).

## Endpoint exclusions đã xác nhận

Các backend-only/internal contracts như push notification service request,
SePay webhook anonymous response, private voucher validation, weather/test
controllers và `VideoController` đã comment toàn bộ không được expose.

## Quy tắc cập nhật catalog

Khi thêm/xóa/đổi endpoint:

1. Audit controller source và authorization policy.
2. Cập nhật contract, API object, key và options factory.
3. Cập nhật row/catalog này.
4. Ghi backend drift/security finding mới vào `backend-contract-audit.md`.
5. Chạy lint và build.
