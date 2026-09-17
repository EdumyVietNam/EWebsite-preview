import {
  HomePage,
  LoginPage,
  ManagementDashboardPage,
  NotFoundPage,
  TeachingDashboardPage,
} from "./config/route-components";
import {
  AppLayout,
  RouteTitleKey,
  type AppRouteConfig,
} from "./config/route-types";

export const DEFAULT_ROUTE_FAVICON = "/favicon.png";

export const appRoutes: AppRouteConfig[] = [
  {
    id: "home",
    index: true,
    titleKey: RouteTitleKey.Home,
    element: <HomePage />,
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
    id: "management",
    path: "system-admin",
    titleKey: RouteTitleKey.Management,
    element: <ManagementDashboardPage />,
    layout: AppLayout.Admin,
  },
  {
    id: "teaching",
    path: "instructor-panel",
    titleKey: RouteTitleKey.Teaching,
    element: <TeachingDashboardPage />,
    layout: AppLayout.Instructor,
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
export const USER_NAVIGATION_ROUTE_IDS = ["home"] as const;

export const getAppRouteById = (routeId: string) =>
  appRoutes.find((route) => route.id === routeId);

export const getAppRoutePath = (route: AppRouteConfig) =>
  route.index ? "/" : `/${route.path ?? ""}`;
