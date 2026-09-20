import type { ReactNode } from "react";
import {
  BellIcon,
  BookOpenIcon,
  ChartBarVertical01Icon,
  FileCheckIcon,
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
      { key: "users", icon: <UsersIcon aria-hidden focusable={false} /> },
      { key: "userRoles", icon: <ShieldIcon aria-hidden focusable={false} /> },
      {
        key: "instructorRequests",
        icon: <UserCheckIcon aria-hidden focusable={false} />,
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
      }, // CAT_DocumentType
      {
        key: "examCategories",
        icon: <FolderIcon aria-hidden focusable={false} />,
      }, // CAT_ExamCategory
      {
        key: "gradingRules",
        icon: <FileCheckIcon aria-hidden focusable={false} />,
      }, // CAT_GradingRule
      {
        key: "instructorRequirements",
        icon: <UserCardIDIcon aria-hidden focusable={false} />,
      }, // CAT_InstructorApplicationRequirement
      { key: "levels", icon: <LayersIcon aria-hidden focusable={false} /> }, // CAT_Level
      {
        key: "notificationTypes",
        icon: <BellIcon aria-hidden focusable={false} />,
      }, // CAT_NotificationType
      {
        key: "occupations",
        icon: <UserCardIDIcon aria-hidden focusable={false} />,
      }, // CAT_Occupation
      { key: "provinces", icon: <MapPinIcon aria-hidden focusable={false} /> }, // CAT_Province
      {
        key: "subjectCategories",
        icon: <BookOpenIcon aria-hidden focusable={false} />,
      }, // CAT_SubjectCategory
      { key: "tags", icon: <TagIcon aria-hidden focusable={false} /> }, // CAT_Tag
      {
        key: "voucherTypes",
        icon: <TicketVoucherIcon aria-hidden focusable={false} />,
      }, // CAT_VoucherType
    ],
  },
  {
    key: "courses",
    items: [
      { key: "courses", icon: <BookOpenIcon aria-hidden focusable={false} /> },
    ],
  },
  {
    key: "exams",
    items: [
      {
        key: "exams",
        icon: <FileDocumentIcon aria-hidden focusable={false} />,
      },
    ],
  },
  {
    key: "revenue",
    items: [
      {
        key: "revenue",
        icon: <ChartBarVertical01Icon aria-hidden focusable={false} />,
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
