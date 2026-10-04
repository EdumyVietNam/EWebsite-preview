import { lazy } from 'react'

export const HomePage = lazy(
  () => import('@/features/common/home/pages/home'),
)
export const CartPage = lazy(
  () => import('@/features/user/cart/pages/cart'),
)
export const HelpCenterPage = lazy(
  () => import('@/features/common/help-center/pages/help-center'),
)
export const TypographyPage = lazy(
  () => import('@/features/common/typography/pages/typography'),
)
export const InstructorsPage = lazy(
  () => import('@/features/common/instructors/pages/instructors'),
)
export const CoursesPage = lazy(
  () => import('@/features/course/list/pages/courses'),
)
export const CourseDetailPage = lazy( 
  () => import('@/features/course/detail/pages/course-detail'),
)
export const CourseLearnPage = lazy(
  () => import('@/features/course/learn/pages/course-learn'),
)
export const ExamsPage = lazy(
  () => import('@/features/common/exams/pages/exams'),
)
export const ExamDetailPage = lazy(
  () => import('@/features/common/exams/detail/pages/exam-detail'),
)
export const ExamTakePage = lazy(
  () => import('@/features/user/exams/take/pages/exam-take'),
)
export const ExamHistoryPage = lazy(
  () => import('@/features/user/exams/history/pages/exam-history'),
)
export const ExamResultPage = lazy(
  () => import('@/features/user/exams/result/pages/exam-result'),
)
export const ExamReviewPage = lazy(
  () => import('@/features/user/exams/result/pages/exam-review'),
)
export const ProfileOverviewPage = lazy(
  () => import('@/features/user/overview/pages/overview'),
)
export const ProfileInformationPage = lazy(
  () => import('@/features/user/information/pages/information'),
)
export const ProfileCoursesPage = lazy(
  () => import('@/features/user/courses/pages/courses'),
)
export const ProfileExamsPage = lazy(
  () => import('@/features/user/exams/pages/exams'),
)
export const ProfilePaymentsPage = lazy(
  () => import('@/features/user/payments/history/pages/history'),
)
export const ProfileCertificatesPage = lazy(
  () => import('@/features/user/certificates/list/pages/certificates'),
)
export const ProfileInstructorApplicationPage = lazy(
  () => import('@/features/user/instructor-application/pages/instructor-application'),
)
export const ProfileDocumentsPage = lazy(
  () => import('@/features/user/documents/pages/documents'),
)
export const LoginPage = lazy(
  () => import('@/features/auth/login/pages/login'),
)
export const RegisterPage = lazy(
  () => import('@/features/auth/register/pages/register'),
)
export const CheckEmailPage = lazy(
  () => import('@/features/auth/register/pages/check-email'),
)
export const ActiveAccountPage = lazy(
  () => import('@/features/auth/register/pages/active-account'),
)
export const ForgotPasswordPage = lazy(
  () => import('@/features/auth/password/pages/forgot-password'),
)
export const ResetEmailPage = lazy(
  () => import('@/features/auth/password/pages/reset-email'),
)
export const ResetPasswordPage = lazy(
  () => import('@/features/auth/password/pages/reset-password'),
)
export const ResetSuccessPage = lazy(
  () => import('@/features/auth/password/pages/reset-success'),
)
export const GoogleCallbackPage = lazy(
  () => import('@/features/auth/google/pages/google-callback'),
)
export const ManagementDashboardPage = lazy(
  () => import('@/features/admin/dashboard/pages/dashboard'),
)
export const AdminUsersPage = lazy(
  () => import('@/features/admin/permission/users/pages/users'),
)
export const AdminUserRolesPage = lazy(
  () => import('@/features/admin/permission/user-roles/pages/user-roles'),
)
export const AdminInstructorRequestsPage = lazy(
  () =>
    import(
      '@/features/admin/permission/instructor-requests/pages/instructor-requests'
    ),
)
export const AdminCourseTypesPage = lazy(
  () => import('@/features/admin/catalog/course-types/pages/course-types'),
)
export const AdminDocumentTypesPage = lazy(() => import('@/features/admin/catalog/document-types/pages/document-types'))
export const AdminExamCategoriesPage = lazy(() => import('@/features/admin/catalog/exam-categories/pages/exam-categories'))
export const AdminInstructorRequirementsPage = lazy(() => import('@/features/admin/catalog/instructor-requirements/pages/instructor-requirements'))
export const AdminLevelsPage = lazy(() => import('@/features/admin/catalog/levels/pages/levels'))
export const AdminNotificationTypesPage = lazy(() => import('@/features/admin/catalog/notification-types/pages/notification-types'))
export const AdminOccupationsPage = lazy(() => import('@/features/admin/catalog/occupations/pages/occupations'))
export const AdminProvincesPage = lazy(() => import('@/features/admin/catalog/provinces/pages/provinces'))
export const AdminSubjectCategoriesPage = lazy(() => import('@/features/admin/catalog/subject-categories/pages/subject-categories'))
export const AdminTagsPage = lazy(() => import('@/features/admin/catalog/tags/pages/tags'))
export const AdminVoucherTypesPage = lazy(() => import('@/features/admin/catalog/voucher-types/pages/voucher-types'))
export const TeachingDashboardPage = lazy(
  () => import('@/features/instructor/dashboard/pages/dashboard'),
)
export const InstructorRevenuePage = lazy(
  () => import('@/features/instructor/revenue/pages/revenue'),
)
export const InstructorCoursesPage = lazy(() => import('@/features/instructor/courses/pages/list/courses'))
export const InstructorCourseCreatePage = lazy(() => import('@/features/instructor/courses/pages/create/course-create'))
export const InstructorCourseBuilderPage = lazy(() => import('@/features/instructor/courses/pages/builder/course-builder'))
export const InstructorCourseSectionPage = lazy(() => import('@/features/instructor/courses/pages/section/course-section'))
export const InstructorCourseLessonPage = lazy(() => import('@/features/instructor/courses/pages/lesson/course-lesson'))
export const AdminCoursesPage = lazy(() => import('@/features/admin/courses/pages/courses'))
export const InstructorExamsPage = lazy(() => import('@/features/instructor/exams/pages/exams/exams'))
export const InstructorExamCreatePage = lazy(() => import('@/features/instructor/exams/pages/create/exam-create'))
export const InstructorExamBuilderPage = lazy(() => import('@/features/instructor/exams/pages/builder/exam-builder'))
export const InstructorExamQuestionPage = lazy(() => import('@/features/instructor/exams/pages/question/exam-question'))
export const AdminExamsPage = lazy(() => import('@/features/admin/exams/pages/exams'))
export const AdminPaymentOrdersPage = lazy(() => import('@/features/admin/payment-orders/pages/payment-orders'))
export const NotFoundPage = lazy(
  () => import('@/features/common/not-found/pages/not-found'),
)
