import type { TransactionProcessStatus } from "@/shared/constants";
import type { ISODateString } from "@/shared/types/iso-date-string";

export type SystemDashboardGranularity = "day" | "month";
export type SystemDashboardRole = "Admin" | "Maintainer" | "Instructor" | "User";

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
