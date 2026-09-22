import type { RouteObject } from "react-router-dom";
import { AuthorizationPolicy } from "@/shared/auth/types";
import {
  RedirectHomeByRole,
  RequireAuth,
  RequirePolicy,
} from "./route-guards";
import { DEFAULT_ROUTE_FAVICON } from "../route-config";
import {
  AppLayout,
  type AppRouteConfig,
  type AppRouteHandle,
} from "./route-types";
import { AdminLayout, InstructorLayout, UserLayout } from "./layout-components";

const getLayout = (route: AppRouteConfig) => route.layout ?? AppLayout.User;

const createRouteHandle = (route: AppRouteConfig): AppRouteHandle => ({
  routeMetadata: {
    id: route.id,
    titleKey: route.titleKey,
    layout: getLayout(route),
    favicon: route.favicon ?? DEFAULT_ROUTE_FAVICON,
    navigationIcon: route.navigationIcon,
    breadcrumbParentId: route.breadcrumbParentId,
    showInBreadcrumb: route.showInBreadcrumb === true,
    leftSide: route.leftSide ?? false,
    rightSide: route.rightSide ?? false,
    leftSideContent: route.leftSideContent,
    rightSideContent: route.rightSideContent,
    noPadding: route.noPadding ?? false,
  },
});

export const createLeafRoute = (route: AppRouteConfig): RouteObject => {
  const shared = {
    element: route.element,
    handle: createRouteHandle(route),
  };

  return route.index
    ? { ...shared, index: true }
    : { ...shared, path: route.path };
};

const applyRoutePolicy = (
  route: AppRouteConfig,
  inheritedPolicy?: AuthorizationPolicy,
): RouteObject => {
  const leaf = createLeafRoute(route);
  if (
    !route.policy ||
    route.policy === AuthorizationPolicy.Public ||
    route.policy === inheritedPolicy
  ) {
    return leaf;
  }

  return {
    element: <RequirePolicy policy={route.policy} />,
    children: [leaf],
  };
};

const isPublicPolicy = (route: AppRouteConfig) =>
  route.policy === AuthorizationPolicy.Public;

export const buildConfiguredRoutes = (
  routes: readonly AppRouteConfig[],
): RouteObject[] => {
  const byLayout = (layout: AppLayout) =>
    routes.filter((route) => getLayout(route) === layout);

  const standaloneRoutes = byLayout(AppLayout.Standalone);
  const fallbackRoutes = standaloneRoutes.filter((route) => route.path === "*");
  const userRoutes = byLayout(AppLayout.User);
  const publicUserRoutes = userRoutes.filter(
    (route) => isPublicPolicy(route) || (!route.requireAuth && !route.policy),
  );
  const protectedUserRoutes = userRoutes.filter(
    (route) => route.requireAuth && !route.policy,
  );
  const policyUserRoutes = userRoutes.filter(
    (route) => route.policy && !isPublicPolicy(route),
  );
  const adminRoutes = byLayout(AppLayout.Admin);
  const instructorRoutes = byLayout(AppLayout.Instructor);
  const publicAdminRoutes = adminRoutes.filter(isPublicPolicy);
  const protectedAdminRoutes = adminRoutes.filter(
    (route) => !isPublicPolicy(route),
  );
  const publicInstructorRoutes = instructorRoutes.filter(isPublicPolicy);
  const protectedInstructorRoutes = instructorRoutes.filter(
    (route) => !isPublicPolicy(route),
  );

  const configuredRoutes: RouteObject[] = [
    ...standaloneRoutes
      .filter((route) => route.path !== "*")
      .map(createLeafRoute),
  ];

  if (userRoutes.length > 0) {
    configuredRoutes.push({
      element: <RedirectHomeByRole />,
      children: [
        {
          element: <UserLayout />,
          children: [
            ...publicUserRoutes.map(createLeafRoute),
            ...(protectedUserRoutes.length > 0
              ? [
                  {
                    element: <RequireAuth />,
                    children: protectedUserRoutes.map(createLeafRoute),
                  },
                ]
              : []),
            ...policyUserRoutes.map((route) => applyRoutePolicy(route)),
          ],
        },
      ],
    });
  }

  if (publicAdminRoutes.length > 0) {
    configuredRoutes.push({
      element: <AdminLayout />,
      children: publicAdminRoutes.map(createLeafRoute),
    });
  }

  if (protectedAdminRoutes.length > 0) {
    configuredRoutes.push({
      element: <RequirePolicy policy={AuthorizationPolicy.AdminOrMaintainer} />,
      children: [
        {
          element: <AdminLayout />,
          children: protectedAdminRoutes.map((route) =>
            applyRoutePolicy(route, AuthorizationPolicy.AdminOrMaintainer),
          ),
        },
      ],
    });
  }

  if (publicInstructorRoutes.length > 0) {
    configuredRoutes.push({
      element: <InstructorLayout />,
      children: publicInstructorRoutes.map(createLeafRoute),
    });
  }

  if (protectedInstructorRoutes.length > 0) {
    configuredRoutes.push({
      element: <RequirePolicy policy={AuthorizationPolicy.InstructorOnly} />,
      children: [
        {
          element: <InstructorLayout />,
          children: protectedInstructorRoutes.map((route) =>
            applyRoutePolicy(route, AuthorizationPolicy.InstructorOnly),
          ),
        },
      ],
    });
  }

  configuredRoutes.push(...fallbackRoutes.map(createLeafRoute));
  return configuredRoutes;
};
