import type { TransactionProcessStatus } from "@/shared/constants";
import type { ISODateString } from "@/shared/types/iso-date-string";

export type SystemDashboardGranularity = "day" | "month";
export type SystemDashboardRole =
  | "Admin"
  | "Maintainer"
  | "Instructor"
  | "User";

export interface SystemDashboardRangeResponse {
  startUtc: ISODateString;
  endUtc: ISODateString;
  comparisonStartUtc: ISODateString;
  comparisonEndUtc: ISODateString;
  granularity: SystemDashboardGranularity;
}

export interface SystemDashboardKpiResponse {
  totalUsers: number;
  newUsers: number;
  newUsersChangePercent: number | null;
  activeContent: number;
  newContent: number;
  revenue: number;
  revenueChangePercent: number | null;
  pendingActions: number;
  newPendingActionsLast24Hours: number;
}

export interface SystemDashboardRevenuePointResponse {
  bucketStartUtc: ISODateString;
  comparisonBucketStartUtc: ISODateString;
  revenue: number;
  comparisonRevenue: number;
}

export interface SystemDashboardRevenueTrendResponse {
  totalRevenue: number;
  comparisonRevenue: number;
  changePercent: number | null;
  points: SystemDashboardRevenuePointResponse[];
}

export interface SystemDashboardTransactionResponse {
  id: number;
  paymentOrderId: number | null;
  code: string;
  gateway: string | null;
  userFullName: string | null;
  userEmail: string | null;
  occurredAtUtc: ISODateString;
  amount: number;
  processStatus: TransactionProcessStatus;
}

export interface SystemDashboardQueueResponse {
  pendingInstructorRequests: number;
  unreconciledTransactions: number;
  draftContent: number;
}

export interface SystemDashboardRoleResponse {
  role: SystemDashboardRole;
  count: number;
  percentage: number;
}

export interface SystemDashboardResponse {
  generatedAtUtc: ISODateString;
  range: SystemDashboardRangeResponse;
  kpis: SystemDashboardKpiResponse;
  revenueTrend: SystemDashboardRevenueTrendResponse;
  recentTransactions: SystemDashboardTransactionResponse[];
  processingQueue: SystemDashboardQueueResponse;
  roleDistribution: SystemDashboardRoleResponse[];
}

export type InstructorDashboardContentType = "course" | "exam";

export interface InstructorDashboardKpiResponse {
  publishedContent: number;
  draftContent: number;
  totalStudents: number;
  newEnrollments: number;
  revenue: number;
  revenueChangePercent: number | null;
  averageRating: number | null;
  unreadMessages: number;
}

export interface InstructorDashboardTrendPointResponse {
  bucketStartUtc: ISODateString;
  comparisonBucketStartUtc: ISODateString;
  revenue: number;
  comparisonRevenue: number;
  enrollments: number;
  comparisonEnrollments: number;
}

export interface InstructorDashboardTrendResponse {
  totalRevenue: number;
  comparisonRevenue: number;
  changePercent: number | null;
  points: InstructorDashboardTrendPointResponse[];
}

export interface InstructorDashboardContentResponse {
  contentType: InstructorDashboardContentType;
  contentId: number;
  title: string;
  thumbnailUrl: string | null;
  businessStatus: number;
  enrollments: number;
  revenue: number;
  averageRating: number | null;
}

export interface InstructorDashboardEnrollmentResponse {
  paymentOrderId: number | null;
  contentType: InstructorDashboardContentType;
  contentId: number;
  contentTitle: string;
  studentId: string;
  studentName: string;
  studentAvatarUrl: string | null;
  enrolledAtUtc: ISODateString;
}

export interface InstructorDashboardReviewResponse {
  id: number;
  contentType: InstructorDashboardContentType;
  contentId: number;
  contentTitle: string;
  studentName: string;
  studentAvatarUrl: string | null;
  rating: number;
  content: string;
  createdAtUtc: ISODateString;
}

export interface InstructorDashboardQueueResponse {
  draftCourses: number;
  draftExams: number;
  unreadMessages: number;
}

export interface InstructorDashboardResponse {
  generatedAtUtc: ISODateString;
  range: SystemDashboardRangeResponse;
  kpis: InstructorDashboardKpiResponse;
  performanceTrend: InstructorDashboardTrendResponse;
  topContent: InstructorDashboardContentResponse[];
  recentEnrollments: InstructorDashboardEnrollmentResponse[];
  recentReviews: InstructorDashboardReviewResponse[];
  workQueue: InstructorDashboardQueueResponse;
}
