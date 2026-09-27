import type { ReactNode } from "react";
import {
  BellIcon,
  BookOpenIcon,
  ChartBarVertical01Icon,
  FileDocumentIcon,
  FolderIcon,
  LayersIcon,
  MapPinIcon,
  ShieldIcon,
  TagIcon,
  TicketVoucherIcon,
  UserCardIDIcon,
  UserCheckIcon,
  UsersIcon,
} from "@/shared/icons";

type AdminTranslations = typeof import("@/shared/lib/i18n/locales/vi.json");
type AdminGroupKey = keyof AdminTranslations["layouts"]["admin"]["groups"];
type AdminItemKey = keyof AdminTranslations["layouts"]["admin"]["items"];

interface AdminNavigationItem {
  key: AdminItemKey;
  icon: ReactNode;
  routeId?: string;
}

interface AdminNavigationGroup {
  key: AdminGroupKey;
  items: readonly AdminNavigationItem[];
}

// Mục có routeId là trang đã triển khai; các mục còn lại tiếp tục ở trạng thái disabled.
export const ADMIN_NAVIGATION_GROUPS: readonly AdminNavigationGroup[] = [
  {
    key: "permissions",
    items: [
      { key: "users", icon: <UsersIcon aria-hidden focusable={false} />, routeId: "admin-users" },
      { key: "userRoles", icon: <ShieldIcon aria-hidden focusable={false} />, routeId: "admin-user-roles" },
      {
        key: "instructorRequests",
        icon: <UserCheckIcon aria-hidden focusable={false} />,
        routeId: "admin-instructor-requests",
      },
    ],
  },
  {
    key: "catalogs",
    items: [
      {
        key: "courseTypes",
        icon: <BookOpenIcon aria-hidden focusable={false} />,
        routeId: "admin-course-types",
      }, // CAT_CourseType
      {
        key: "documentTypes",
        icon: <FileDocumentIcon aria-hidden focusable={false} />,
        routeId: "admin-document-types",
      }, // CAT_DocumentType
      {
        key: "examCategories",
        icon: <FolderIcon aria-hidden focusable={false} />,
        routeId: "admin-exam-categories",
      }, // CAT_ExamCategory
      {
        key: "instructorRequirements",
        icon: <UserCardIDIcon aria-hidden focusable={false} />,
        routeId: "admin-instructor-requirements",
      }, // CAT_InstructorApplicationRequirement
      { key: "levels", icon: <LayersIcon aria-hidden focusable={false} />, routeId: "admin-levels" }, // CAT_Level
      {
        key: "notificationTypes",
        icon: <BellIcon aria-hidden focusable={false} />,
        routeId: "admin-notification-types",
      }, // CAT_NotificationType
      {
        key: "occupations",
        icon: <UserCardIDIcon aria-hidden focusable={false} />,
        routeId: "admin-occupations",
      }, // CAT_Occupation
      { key: "provinces", icon: <MapPinIcon aria-hidden focusable={false} />, routeId: "admin-provinces" }, // CAT_Province
      {
        key: "subjectCategories",
        icon: <BookOpenIcon aria-hidden focusable={false} />,
        routeId: "admin-subject-categories",
      }, // CAT_SubjectCategory
      { key: "tags", icon: <TagIcon aria-hidden focusable={false} />, routeId: "admin-tags" }, // CAT_Tag
      {
        key: "voucherTypes",
        icon: <TicketVoucherIcon aria-hidden focusable={false} />,
        routeId: "admin-voucher-types",
      }, // CAT_VoucherType
    ],
  },
  {
    key: "courses",
    items: [
      { key: "courses", icon: <BookOpenIcon aria-hidden focusable={false} />, routeId: "admin-courses" },
    ],
  },
  {
    key: "exams",
    items: [
      {
        key: "exams",
        icon: <FileDocumentIcon aria-hidden focusable={false} />,
        routeId: "admin-exams",
      },
    ],
  },
  {
    key: "revenue",
    items: [
      {
        key: "revenue",
        icon: <ChartBarVertical01Icon aria-hidden focusable={false} />,
        routeId: "admin-payment-orders",
      },
    ],
  },
];

// Chỉ lấy các route đã có page; mục chưa có route vẫn hiển thị dạng disabled.
export const ADMIN_NAVIGATION_ROUTE_IDS = [
  "management",
  ...ADMIN_NAVIGATION_GROUPS.flatMap((group) =>
    group.items.flatMap((item) => (item.routeId ? [item.routeId] : [])),
  ),
];
