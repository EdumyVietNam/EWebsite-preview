import { AuthorizationPolicy } from "@/shared/auth";
import {
  ActiveAccountPage,
  AdminCourseTypesPage,  AdminDocumentTypesPage,
  AdminExamCategoriesPage,
  AdminInstructorRequirementsPage,
  AdminLevelsPage,
  AdminNotificationTypesPage,
  AdminOccupationsPage,
  AdminProvincesPage,
  AdminSubjectCategoriesPage,
  AdminTagsPage,
  AdminVoucherTypesPage,
  CheckEmailPage,
  CourseDetailPage,
  CoursesPage,
  ForgotPasswordPage,
  GoogleCallbackPage,
  HelpCenterPage,
  HomePage,
  InstructorsPage,
  LoginPage,
  ManagementDashboardPage,
  NotFoundPage,
  ProfileOverviewPage,
  ProfileInformationPage,
  ProfileCoursesPage,
  ProfileExamsPage,
  ProfileInstructorApplicationPage,
  ProfileDocumentsPage,
  RegisterPage,
  ResetEmailPage,
  ResetPasswordPage,
  ResetSuccessPage,
  TeachingDashboardPage,
} from "./config/route-components";
import {
  AppLayout,
  RouteTitleKey,
  type AppRouteConfig,
} from "./config/route-types";
import {
  BookOpenIcon,
  House01Icon,
  SettingsIcon,
} from "@/shared/icons";

export const DEFAULT_ROUTE_FAVICON = "/favicon.png";

export const googleCallbackRoute: AppRouteConfig = {
  id: "google-callback",
  path: "auth/callback",
  titleKey: RouteTitleKey.GoogleCallback,
  element: <GoogleCallbackPage />,
  layout: AppLayout.Standalone,
  showInBreadcrumb: false,
};

export const appRoutes: AppRouteConfig[] = [
  {
    id: "home",
    index: true,
    titleKey: RouteTitleKey.Home,
    element: <HomePage />,
    navigationIcon: <House01Icon aria-hidden focusable={false} />,
  },
  {
    id: "instructors",
    path: "instructors",
    titleKey: RouteTitleKey.Instructors,
    element: <InstructorsPage />,
    showInBreadcrumb: false,
  },
  {
    id: "help-center",
    path: "help-center",
    titleKey: RouteTitleKey.HelpCenter,
    element: <HelpCenterPage />,
    showInBreadcrumb: false,
  },
  {
    id: "courses",
    path: "courses",
    titleKey: RouteTitleKey.Courses,
    element: <CoursesPage />,
    showInBreadcrumb: false,
  },
  {
    id: "course-detail",
    path: "courses/:id",
    titleKey: RouteTitleKey.Courses,
    element: <CourseDetailPage />,
    showInBreadcrumb: false,
  },
  {
    id: "profile",
    path: "profile",
    titleKey: RouteTitleKey.Profile,
    element: <ProfileOverviewPage />,
    layout: AppLayout.User,
    requireAuth: true,
    showInBreadcrumb: false,
  },
  {
    id: "profile-information",
    path: "profile/information",
    titleKey: RouteTitleKey.ProfileInformation,
    element: <ProfileInformationPage />,
    layout: AppLayout.User,
    requireAuth: true,
    showInBreadcrumb: false,
  },
  {
    id: "profile-courses",
    path: "profile/courses",
    titleKey: RouteTitleKey.ProfileCourses,
    element: <ProfileCoursesPage />,
    layout: AppLayout.User,
    requireAuth: true,
    showInBreadcrumb: false,
  },
  {
    id: "profile-exams",
    path: "profile/exams",
    titleKey: RouteTitleKey.ProfileExams,
    element: <ProfileExamsPage />,
    layout: AppLayout.User,
    requireAuth: true,
    showInBreadcrumb: false,
  },
  {
    id: "profile-instructor-application",
    path: "profile/instructor-application",
    titleKey: RouteTitleKey.ProfileInstructorApplication,
    element: <ProfileInstructorApplicationPage />,
    layout: AppLayout.User,
    requireAuth: true,
    showInBreadcrumb: false,
  },
  {
    id: "profile-documents",
    path: "profile/documents",
    titleKey: RouteTitleKey.ProfileDocuments,
    element: <ProfileDocumentsPage />,
    layout: AppLayout.User,
    requireAuth: true,
    showInBreadcrumb: false,
  },
  {
    id: "login",
    path: "login",
    titleKey: RouteTitleKey.Login,
    element: <LoginPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "register",
    path: "register",
    titleKey: RouteTitleKey.Register,
    element: <RegisterPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "check-email",
    path: "check-email",
    titleKey: RouteTitleKey.CheckEmail,
    element: <CheckEmailPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "active-account",
    path: "active-account",
    titleKey: RouteTitleKey.ActiveAccount,
    element: <ActiveAccountPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "forgot-password",
    path: "forgot-password",
    titleKey: RouteTitleKey.ForgotPassword,
    element: <ForgotPasswordPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "reset-email",
    path: "reset-email",
    titleKey: RouteTitleKey.ResetEmail,
    element: <ResetEmailPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "reset-password",
    path: "reset-password",
    titleKey: RouteTitleKey.ResetPassword,
    element: <ResetPasswordPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "reset-success",
    path: "reset-success",
    titleKey: RouteTitleKey.ResetSuccess,
    element: <ResetSuccessPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
  {
    id: "management",
    path: "system-admin",
    titleKey: RouteTitleKey.Management,
    element: <ManagementDashboardPage />,
    layout: AppLayout.Admin,
    policy: AuthorizationPolicy.Public, // public to test.
    navigationIcon: <SettingsIcon aria-hidden focusable={false} />,
  },
  {
    id: "admin-course-types",
    path: "system-admin/course-types",
    titleKey: RouteTitleKey.AdminCourseTypes,
    element: <AdminCourseTypesPage />,
    layout: AppLayout.Admin,
    requireAuth: true,
    breadcrumbParentId: "management",
    navigationIcon: <BookOpenIcon aria-hidden focusable={false} />,
  },
  { id: "admin-document-types", path: "system-admin/document-types", titleKey: RouteTitleKey.AdminDocumentTypes, element: <AdminDocumentTypesPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-exam-categories", path: "system-admin/exam-categories", titleKey: RouteTitleKey.AdminExamCategories, element: <AdminExamCategoriesPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-instructor-requirements", path: "system-admin/instructor-requirements", titleKey: RouteTitleKey.AdminInstructorRequirements, element: <AdminInstructorRequirementsPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-levels", path: "system-admin/levels", titleKey: RouteTitleKey.AdminLevels, element: <AdminLevelsPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-notification-types", path: "system-admin/notification-types", titleKey: RouteTitleKey.AdminNotificationTypes, element: <AdminNotificationTypesPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-occupations", path: "system-admin/occupations", titleKey: RouteTitleKey.AdminOccupations, element: <AdminOccupationsPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-provinces", path: "system-admin/provinces", titleKey: RouteTitleKey.AdminProvinces, element: <AdminProvincesPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-subject-categories", path: "system-admin/subject-categories", titleKey: RouteTitleKey.AdminSubjectCategories, element: <AdminSubjectCategoriesPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-tags", path: "system-admin/tags", titleKey: RouteTitleKey.AdminTags, element: <AdminTagsPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  { id: "admin-voucher-types", path: "system-admin/voucher-types", titleKey: RouteTitleKey.AdminVoucherTypes, element: <AdminVoucherTypesPage />, layout: AppLayout.Admin, requireAuth: true, breadcrumbParentId: "management" },
  {
    id: "teaching",
    path: "instructor-panel",
    titleKey: RouteTitleKey.Teaching,
    element: <TeachingDashboardPage />,
    layout: AppLayout.Instructor,
    policy: AuthorizationPolicy.Public, // public to test.
    navigationIcon: <BookOpenIcon aria-hidden focusable={false} />,
  },
  {
    id: "not-found",
    path: "*",
    titleKey: RouteTitleKey.NotFound,
    element: <NotFoundPage />,
    layout: AppLayout.Standalone,
    showInBreadcrumb: false,
  },
];

export const INSTRUCTOR_NAVIGATION_ROUTE_IDS = ["teaching"] as const;
export const USER_NAVIGATION_ROUTE_IDS = ["home", "instructors", "help-center"] as const;

export const getAppRouteById = (routeId: string) =>
  appRoutes.find((route) => route.id === routeId);

export const getAppRoutePath = (route: AppRouteConfig) =>
  route.index ? "/" : `/${route.path ?? ""}`;


/*
khi đã tạo page quản lý người dùng, khai báo route /vi/system-admin/
  users như sau.

  Trong route-components.ts:

  export const AdminUsersPage = lazy(
    () => import("@/features/admin/users/pages/users"),
  );

  Thêm AdminUsers: "adminUsers" vào RouteTitleKey, rồi thêm routes.adminUsers
  vào cả vi.json và en.json. Sau đó thêm vào appRoutes:

  {
    id: "admin-users",
    path: "system-admin/users",
    titleKey: RouteTitleKey.AdminUsers,
    element: <AdminUsersPage />,
    layout: AppLayout.Admin,
    breadcrumbParentId: "management",
  }

  Cuối cùng, trong src/app/router/admin-navigation.tsx, gắn route vào mục users
  đã có:

  { key: "users", icon: <UsersIcon aria-hidden />, routeId: "admin-users" }

  Mục này sẽ chuyển từ disabled thành liên kết. Route Admin mặc định chỉ cho
  Admin hoặc Maintainer truy cập; không cần khai báo thêm policy nếu dùng quyền
  mặc định đó.
*/
