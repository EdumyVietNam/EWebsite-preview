import type { PagingRequest } from "@/shared/types/paging-request";
import type { SystemDashboardRequest } from "@/entities/dtos/system-dashboard-request";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";

const systemRootKey = ["system"] as const;

const createCatalogQueryKeys = <TResource extends string>(
  resource: TResource,
) => {
  const all = [...systemRootKey, "catalogs", resource] as const;

  return {
    all,
    active: () => [...all, "active"] as const,
    lists: () => [...all, "list"] as const,
    list: (params: Readonly<PagingRequest>) =>
      [...all, "list", params] as const,
    details: () => [...all, "detail"] as const,
    detail: (id: number) => [...all, "detail", id] as const,
  } as const;
};

export const systemQueryKeys = {
  all: systemRootKey,

  profile: () => [...systemRootKey, "profile"] as const,
  profileDashboard: () => [...systemRootKey, "profile", "dashboard"] as const,
  profileDocuments: () => [...systemRootKey, "profile", "documents"] as const,
  dashboardOverview: (params: Readonly<SystemDashboardRequest>) =>
    [...systemRootKey, "dashboard", "overview", params] as const,
  instructorDashboardOverview: (params: Readonly<SystemDashboardRequest>) =>
    [...systemRootKey, "dashboard", "instructor", "overview", params] as const,
  jobProgress: (jobId: string) =>
    [...systemRootKey, "jobs", jobId, "progress"] as const,

  instructorRequests: () => [...systemRootKey, "instructor-requests"] as const,
  activeInstructorRequests: () =>
    [...systemRootKey, "instructor-requests", "active"] as const,
  instructorRequestList: (params: Readonly<PagingRequest>) =>
    [...systemRootKey, "instructor-requests", "list", params] as const,
  instructorRequestDetail: (id: number) =>
    [...systemRootKey, "instructor-requests", "detail", id] as const,
  instructorRequestsGrouped: () =>
    [...systemRootKey, "instructor-requests", "grouped"] as const,
  myInstructorRequestsGrouped: () =>
    [...systemRootKey, "instructor-requests", "my", "grouped"] as const,

  notifications: () => [...systemRootKey, "notifications"] as const,
  notificationUnreadCount: () => [...systemRootKey, "notifications", "unread-count"] as const,
  notificationLists: () => [...systemRootKey, "notifications", "list"] as const,
  notificationList: (params: Readonly<PagingRequest>) =>
    [...systemRootKey, "notifications", "list", params] as const,
  notificationDetails: () =>
    [...systemRootKey, "notifications", "detail"] as const,
  notificationDetail: (notificationId: number) =>
    [...systemRootKey, "notifications", "detail", notificationId] as const,

  chats: () => [...systemRootKey, "chats"] as const,
  chatConversationLists: () =>
    [...systemRootKey, "chats", "conversations", "list"] as const,
  chatConversationList: (params: Readonly<PagingRequest>) =>
    [...systemRootKey, "chats", "conversations", "list", params] as const,
  chatConversationDetails: () =>
    [...systemRootKey, "chats", "conversations", "detail"] as const,
  chatConversationDetail: (conversationId: number) =>
    [
      ...systemRootKey,
      "chats",
      "conversations",
      "detail",
      conversationId,
    ] as const,
  chatMessagesRoot: (conversationId: number) =>
    [
      ...systemRootKey,
      "chats",
      "conversations",
      conversationId,
      "messages",
    ] as const,
  chatMessages: (
    conversationId: number,
    pageSize = PAGINATION_CONFIG.pageSize.messages,
  ) =>
    [
      ...systemRootKey,
      "chats",
      "conversations",
      conversationId,
      "messages",
      { pageSize },
    ] as const,

  courses: () => [...systemRootKey, "courses"] as const,
  activeCourses: () => [...systemRootKey, "courses", "active"] as const,
  courseLists: () => [...systemRootKey, "courses", "list"] as const,
  courseList: (params: Readonly<PagingRequest>) =>
    [...systemRootKey, "courses", "list", params] as const,
  courseDetails: () => [...systemRootKey, "courses", "detail"] as const,
  courseDetail: (courseId: number) =>
    [...systemRootKey, "courses", "detail", courseId] as const,

  exams: () => [...systemRootKey, "exams"] as const,
  examLists: () => [...systemRootKey, "exams", "list"] as const,
  examList: (params: Readonly<PagingRequest>) =>
    [...systemRootKey, "exams", "list", params] as const,
  examDetails: () => [...systemRootKey, "exams", "detail"] as const,
  examDetail: (examId: number) =>
    [...systemRootKey, "exams", "detail", examId] as const,

  catalogs: {
    courseTypes: createCatalogQueryKeys("course-types"),
    documentTypes: createCatalogQueryKeys("document-types"),
    examCategories: createCatalogQueryKeys("exam-categories"),
    gradingRules: createCatalogQueryKeys("grading-rules"),
    levels: createCatalogQueryKeys("levels"),
    instructorApplicationRequirements: createCatalogQueryKeys(
      "instructor-application-requirements",
    ),
    notificationTypes: createCatalogQueryKeys("notification-types"),
    occupations: createCatalogQueryKeys("occupations"),
    provinces: createCatalogQueryKeys("provinces"),
    subjectCategories: createCatalogQueryKeys("subject-categories"),
    tags: createCatalogQueryKeys("tags"),
    voucherTypes: createCatalogQueryKeys("voucher-types"),
  },
} as const;
