# Backend contract audit

Audit source: the Authentication, Course Management, Payment, and System
Management modules under `BE/`, with System Management treated as the canonical
owner of the shared database schema.

## Wire conventions

- All controller routes are prefixed with `<module>/api/v2`.
- `ReturnResponseAttribute` wraps object results as
  `{ success: boolean, error: string, data: T }`.
- JSON property names are camel-cased.
- Enums are serialized as numbers unless a controller explicitly calls
  `ToString()`.
- `DateTime` and `DateTimeOffset` values arrive as ISO date-time strings.
- Circular database navigation properties are ignored during serialization.

## Frontend mapping

- `src/entities/models` mirrors the 42 database models from
  `SystemManagementModule/Presentation.Models/Models` plus inherited ASP.NET
  `IdentityUser` fields. Their common `BaseEntity` contract lives in
  `src/shared/types`.
- `src/entities/dtos/<type-name>` contains browser-facing request/DTO contracts.
- `src/entities/viewmodels/<type-name>` contains browser-facing response and
  SignalR contracts.
- Backend `CAT_*`, `*VM`, `*Req`, and suffix-first create names are normalized to
  frontend PascalCase names ending in `Request` or `Response`.
- `src/entities/apis/<route-module>/<controller>.api.ts` mirrors each active
  application controller. API methods return the unwrapped payload rather than
  `AxiosResponse`, accept an optional `AbortSignal`, and use the Axios client for
  their owning gateway module.

## API coverage

The historical audit snapshot records 222 active application endpoints across
39 controllers. These baseline counts do not include later additions;
the completed Global Search contract is recorded separately below.

| Gateway module | Controllers | Endpoints |
| --- | ---: | ---: |
| `authen-module` | 4 | 24 |
| `course-module` | 12 | 77 |
| `payment-module` | 3 | 13 |
| `system-module` | 20 | 108 |

File uploads use `FormData` and leave multipart boundary generation to the
browser. Template downloads request `Blob` payloads. Authentication API methods
only perform HTTP work; feature code owns all Zustand token mutations.

Every API method has a matching TanStack Query options factory under
`src/entities/queries`: read operations use `queryOptions` (chat history uses
`infiniteQueryOptions`), while commands, uploads, and downloads use
`mutationOptions` with a mutation key and dependency-aware cache invalidation.

The shared Axios interceptors attach the latest Zustand access token whenever
one exists, including on public first-party endpoints. Auth lifecycle requests
use `skipTokenRefresh` to prevent refresh recursion and
`skipAuthFailureHandling` to ensure an expected `401` does not clear an existing
session.

Frontend route authorization mirrors the backend role policies by decoding the
access-token `sub`, `exp`, and role claims. ASP.NET role claims are accepted as
either `role`, `roles`, or the full role-claim URI, and a role may be encoded as
a string or array. This decoding is only a UI gate; backend authorization remains
authoritative.

## Confirmed backend drift

### User Profile course certificates

The completed sibling CourseManagementModule provides authenticated
`GET /course-module/api/v2/Certificate/MyCourseCertificates` and
`GET /course-module/api/v2/Certificate/MyCourseCertificates/{id}/Pdf`.
Current user comes from JWT, never a frontend userId. The list contract is
`MyCourseCertificateResponse[]` (see API reference), with no userId or
certificateUrl. The PDF is binary application/pdf, not a JSON envelope or redirect.

Backend eligibility requires an Active certificate record, its existing course,
and enrollment for the same user/course with Progress >= 100. CompletedAt can be
null; IsCertificateIssued and current catalog/enrollment statuses are not gates.
Exams resolve directly by CourseId or through Lesson → Section → Course; both
relationships must agree when present. Manual certificates with ExamId null are
valid if the course has a valid exam. Frontend displays backend results without
reimplementing these rules or requiring ExamId/CompletedAt.

The PDF endpoint rechecks eligibility and strict ownership, including for Admin.
Foreign and unknown IDs both return 404. Missing files remain possible in the
list and are handled by preview UI. Legacy GetById now permits owner or Admin
and keeps its old contract; the new screen does not consume that legacy detail.
Public objects already exposed on Supabase remain reachable by previously leaked
URLs; API authorization cannot revoke those URLs.

### Global Search contract

The completed `CourseManagementModule` Search controller (sibling repository,
not the historical `BE/` audit snapshot) exposes public
`GET /course-module/api/v2/Search?keyword=...`. The unwrapped payload is an array
of `{ id: number; type: 0 | 1; title: string; thumbnailUrl: string | null }`.
The backend returns at most 10 combined matches, with numeric Course = 0 and
Exam = 1. Course and Exam IDs can coincide; frontend identity includes both type
and ID. Both types require Active + Published; the completed backend follows
the standalone Exam catalog (`CourseId` and `LessonId` null).
Normalization and visibility remain backend responsibilities. Header search
does not access private, owned, or admin listings.

- Payment `PaymentOrderController.history` trả danh sách phân trang chỉ cho chủ đơn, với bản chụp sản phẩm từ thời điểm tạo đơn. Migration ở System Management khôi phục các liên kết sản phẩm cũ còn tồn tại; `itemsComplete: false` báo dữ liệu cũ có thể thiếu. API trạng thái theo mã cũng kiểm tra chủ đơn.

- `SystemDashboardController` là endpoint tổng hợp read-only thuộc System
  Management, dùng chung database cho Identity, Course/Exam và Payment. Endpoint
  yêu cầu policy `AdminOrMaintainer`; doanh thu chỉ lấy đơn `Paid`, còn role
  distribution phân loại mỗi tài khoản theo vai trò có quyền cao nhất để tránh
  đếm trùng.

- System `MediaType.Other` is `3`; Course adds `Image = 3` and moves `Other` to
  `4`. Database models use the System value set.
- System `JobType` contains Email, AvatarUpload, and DocumentUpload. Course has
  seven job types, so its job values are represented separately as
  `CourseJobType`.
- Authentication paging accepts up to 100 items; Course and System cap page size
  at 20 even though the request shape is identical.
- Course/System define different `CourseVM`, `CourseSectionVM`, `LessonVM`,
  `ResourceVM`, and `ExamVM` shapes. System variants therefore use a `System*`
  prefix in TypeScript.
- Authentication exposes the refresh action with the backend spelling
  `RefrestToken`.
- Several upload/import/payment endpoints return an anonymous object already
  containing `success`/`data`; the global result filter wraps that object again.
  Their response types intentionally preserve this nested shape.
- Authentication `GoogleController` now uses `[Route("[controller]")]`; its
  web login action is exposed as `POST /Google/web/Login`.
- `CourseController.Disable` now uses the module-relative route
  `DELETE /api/v2/Course/Disable/:id` and is exposed by `courseApi.disable`.
- The grading-rule controller route is `/api/v2/GradingRule`, not
  `/api/v2/CatGradingRule`; the frontend keeps the domain-facing
  `catGradingRuleApi` name but uses the controller route on the wire.
- Course `ExamController` exposes `GET /api/v2/Exam/:id` for public
  standalone Published/Active exams; course-attached exams require Admin/owner
  or an Active course enrollment. `enrolledAt` resolves via `ExamEnrollments`
  (standalone) or `Enrollments` (course). New `GET /api/v2/Exam/ByCourse/:courseId`
  returns the single exam of a course (1 course - 1 exam, direct `CourseId` or via
  `Lesson.Section`) for owners and Active enrollees, otherwise `404` (no exam or
  no permission). `InstructorPagination`/`Instructor/:id` now include
  course-attached exams owned by the instructor plus `courseTitle`.
  `Create`/`Update` validate `CourseId` tồn tại + cùng creator/Admin +
  `Lesson.Section.CourseId == CourseId` + mỗi course tối đa 1 đề
  (trùng → `400`). Đề thi bóc ngẫu nhiên `QuestionsPerAttempt` mỗi lượt nên 1 đề/khóa là đủ.
- Course `CourseController.GetById` likewise returns non-deleted courses to
  active enrollees after publication changes; `OwnCoursesPagination` includes
  those courses. Public access remains limited to Published/Active courses.
  Public course list/detail metadata omits resource URLs. `Lesson/:id` now
  requires an active enrollment, course owner, or admin; learners can only
  retrieve Published/Active lessons in Published/Active sections.
- Course progress now records completed sections per enrollment in
  `EnrollmentSectionCompletions`, migrated by SystemManagementModule. The
  `completedSectionIds` response reflects this table; existing enrollment
  percentages are retained without inventing old section history.
- `OwnExamsPagination` requires authentication, not the Instructor role.
- `Exam/CreatePaper` and `SubmitExam` require authentication plus an active
  enrollment (standalone exams via `ExamEnrollments`, course/lesson exams via
  `Enrollments` resolved through `Lesson.Section`); Admin and the exam creator
  bypass. Course exams additionally require `Enrollment.Progress >= 100`,
  otherwise `403 course_not_completed`. Missing enrollment returns
  `403 exam_not_enrolled/course_not_enrolled`.
  No free-price bypass: the product minimum is 10k (course exam price follows
  the course price, FE locks the field). Pass + `Progress >= 100` auto-issues
  one certificate per `(user, course)` and flags `Enrollment.IsCertificateIssued`.
- `Exam/CreatePaper` takes `{ isNew?, attemptId? }`: `isNew` null/true starts a
  new attempt and keeps old opens resumable; `isNew: false + attemptId` resumes
  that exact attempt, auto-submits it and returns `410 exam_attempt_expired`
  when past `StartAt + Duration`. Already submitted returns `400`, wrong owner
  returns `403`, missing attempt returns `404`. Rate limit is `1 req/60s` per
  user per exam (`429`) for new attempts only (checked in-action via DB;
  resuming with `isNew: false` is exempt). There is no cleanup worker and no `ExpiresAt` snapshot;
  expiry is computed from the current exam `DurationMinutes`.
- `Exam/SubmitExam` is single-choice: at most one distinct option per question
  (DB unique on `(AttemptId, QuestionId)`), more in one body returns `400
  invalid_request`. An already-submitted attempt returns `409
  exam_attempt_already_submitted`, including the loser of a concurrent submit
  race (expiry autosubmit vs manual submit vs history settle); concurrent expiry
  settle on `CreatePaper`-continue still answers `410`, and on
  `ExamAttempt/Pagination` is best-effort (a lost race only logs, the read
  still succeeds).
- `ExamAttempt/Pagination` requires authentication and defaults to
  `currentUserId`; querying another `userId` returns `403 access_denied`
  (Admin or the instructor owning the exam may view all). When filtered by
  `examId` it settles expired opens on read (grade + submit from drafts) and
  keeps max 20 records per user per exam by soft-deleting the oldest submitted
  ones, so a second read may flip `Chua nop` to `Da nop` and shrink `totalRecords`.
- `ExamAttempt/Count` (`GET .../Count?examId=&userId= → { total }`) is a pure
  read with the same `userId`/`403` gate. It counts every row for the
  `(user, exam)` pair **including soft-deleted ones**, so it is the lifetime
  total the detail page shows as `Lượt đã làm`. The history page notes the
  20-record cap next to its own `totalRecords`.
- `ExamAttempt/Pagination` requires authentication and defaults to
  `currentUserId`; querying another `userId` returns `403 access_denied`
  (Admin or the instructor owning the exam may view all). `GetById`, `GetResult`
  and `Delete` check `attempt.UserId` with an Admin bypass.
- `Exam/Pagination`, `GetActive` and `GetById` stay public via
  `[AllowAnonymous]` (required under the global authorize filter); only
  attempt creation, submission and attempt history are authenticated.

## Excluded backend-only contracts

- Internal `PushNotificationRequest` copies used for service-to-service calls.
- `SePayWebhookResp` and webhook-only anonymous responses/actions.
- Payment `VoucherValidateResult`, which is only used by a private controller
  helper.
- Authentication instructor-request/user-document contracts that currently have
  no public controller action, plus internal `JwtVM` and `TokenResult`.
- DbContext, migrations, initialization classes, weather/test controllers, and
  the fully commented-out video controller.

## Security finding

`AuthenticationModule/UserController.Pagingnation` returns `ApplicationUser`
entities directly. That inherited shape contains fields such as `passwordHash`,
`securityStamp`, and `concurrencyStamp`. The frontend type mirrors the current
wire contract for accuracy, but the backend should replace this response with a
safe user DTO before the endpoint is used in production.
