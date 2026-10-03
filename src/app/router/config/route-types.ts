import type { ReactNode } from "react";
import type { AuthorizationPolicy } from "@/shared/auth/types";

export const AppLayout = {
  User: "user",
  Admin: "admin",
  Instructor: "instructor",
  Standalone: "standalone",
} as const;

export type AppLayout = (typeof AppLayout)[keyof typeof AppLayout];

export const RouteTitleKey = {
  Home: "home",
  Cart: "cart",
  HelpCenter: "helpCenter",
  Typography: "typography",
  Instructors: "instructors",
  Courses: "courses",
  CourseDetail: "courseDetail",
  CourseLearn: "courseLearn",
  Exams: "exams",
  ExamDetail: "examDetail",
  ExamTake: "examTake",
  ExamHistory: "examHistory",
  ExamResult: "examResult",
  ExamReview: "examReview",
  Profile: "profile",
  ProfileInformation: "profileInformation",
  ProfileCourses: "profileCourses",
  ProfileExams: "profileExams",
  ProfileCertificates: "profileCertificates",
  ProfilePayments: "profilePayments",
  ProfileInstructorApplication: "profileInstructorApplication",
  ProfileDocuments: "profileDocuments",
  Login: "login",
  Register: "register",
  CheckEmail: "checkEmail",
  ActiveAccount: "activeAccount",
  ForgotPassword: "forgotPassword",
  ResetEmail: "resetEmail",
  ResetPassword: "resetPassword",
  ResetSuccess: "resetSuccess",
  GoogleCallback: "googleCallback",
  Management: "management",
  AdminUsers: "adminUsers",
  AdminUserRoles: "adminUserRoles",
  AdminInstructorRequests: "adminInstructorRequests",
  AdminCourseTypes: "adminCourseTypes",
  AdminDocumentTypes: "adminDocumentTypes",
  AdminExamCategories: "adminExamCategories",
  AdminInstructorRequirements: "adminInstructorRequirements",
  AdminLevels: "adminLevels",
  AdminNotificationTypes: "adminNotificationTypes",
  AdminOccupations: "adminOccupations",
  AdminProvinces: "adminProvinces",
  AdminSubjectCategories: "adminSubjectCategories",
  AdminTags: "adminTags",
  AdminVoucherTypes: "adminVoucherTypes",
  Teaching: "teaching",
  InstructorRevenue: "instructorRevenue",
  InstructorCourses: "instructorCourses",
  InstructorDraftCourses: "instructorDraftCourses",
  InstructorPublishedCourses: "instructorPublishedCourses",
  InstructorCourseCreate: "instructorCourseCreate",
  InstructorCourseBuilder: "instructorCourseBuilder",
  InstructorCourseSection: "instructorCourseSection",
  InstructorCourseLesson: "instructorCourseLesson",
  AdminCourses: "adminCourses",
  InstructorExams: "instructorExams",
  InstructorDraftExams: "instructorDraftExams",
  InstructorPublishedExams: "instructorPublishedExams",
  InstructorExamCreate: "instructorExamCreate",
  InstructorExamBuilder: "instructorExamBuilder",
  InstructorExamQuestion: "instructorExamQuestion",
  AdminExams: "adminExams",
  AdminPaymentOrders: "adminPaymentOrders",
  NotFound: "notFound",
} as const;

export type RouteTitleKey = (typeof RouteTitleKey)[keyof typeof RouteTitleKey];

export interface AppRouteConfig {
  id: string;
  path?: string;
  index?: boolean;
  titleKey: RouteTitleKey;
  element: ReactNode;
  layout?: AppLayout;
  requireAuth?: boolean;
  policy?: AuthorizationPolicy;
  favicon?: string;
  navigationIcon?: ReactNode;
  breadcrumbParentId?: string;
  showInBreadcrumb?: boolean;
  leftSide?: boolean;
  rightSide?: boolean;
  leftSideContent?: ReactNode;
  rightSideContent?: ReactNode;
  noPadding?: boolean;
}

export interface AppRouteMetadata {
  id: string;
  titleKey: RouteTitleKey;
  layout: AppLayout;
  favicon: string;
  navigationIcon?: ReactNode;
  breadcrumbParentId?: string;
  showInBreadcrumb: boolean;
  leftSide: boolean;
  rightSide: boolean;
  leftSideContent?: ReactNode;
  rightSideContent?: ReactNode;
  noPadding: boolean;
}

export interface AppRouteHandle {
  routeMetadata: AppRouteMetadata;
}
