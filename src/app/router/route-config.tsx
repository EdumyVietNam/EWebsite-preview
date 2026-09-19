import {
  ActiveAccountPage,
  CheckEmailPage,
  GoogleCallbackPage,
  HelpCenterPage,
  HomePage,
  InstructorsPage,
  LoginPage,
  ManagementDashboardPage,
  NotFoundPage,
  RegisterPage,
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
    id: "management",
    path: "system-admin",
    titleKey: RouteTitleKey.Management,
    element: <ManagementDashboardPage />,
    layout: AppLayout.Admin,
    navigationIcon: <SettingsIcon aria-hidden focusable={false} />,
  },
  {
    id: "teaching",
    path: "instructor-panel",
    titleKey: RouteTitleKey.Teaching,
    element: <TeachingDashboardPage />,
    layout: AppLayout.Instructor,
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

export const ADMIN_NAVIGATION_ROUTE_IDS = ["management"] as const;
export const INSTRUCTOR_NAVIGATION_ROUTE_IDS = ["teaching"] as const;
export const USER_NAVIGATION_ROUTE_IDS = ["home", "instructors", "help-center"] as const;

export const getAppRouteById = (routeId: string) =>
  appRoutes.find((route) => route.id === routeId);

export const getAppRoutePath = (route: AppRouteConfig) =>
  route.index ? "/" : `/${route.path ?? ""}`;
