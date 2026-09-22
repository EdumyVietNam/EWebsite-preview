import { useMemo } from "react";
import { useLocation, useMatches } from "react-router-dom";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { getAppRouteById, getAppRoutePath } from "../route-config";
import type {
  AppRouteConfig,
  AppRouteHandle,
  AppRouteMetadata,
} from "./route-types";

export const useLayoutNavigation = (routeIds: readonly string[]) => {
  const location = useLocation();
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.routes,
  });

  const items = useMemo(
    () =>
      routeIds.flatMap((routeId) => {
        const route = getAppRouteById(routeId);
        if (!route) return [];

        const path = buildPath(getAppRoutePath(route));
        return [
          {
            key: route.id,
            label: t(route.titleKey),
            icon: route.navigationIcon,
            path,
          },
        ];
      }),
    [buildPath, routeIds, t],
  );

  const selectedKeys = items
    .filter(({ path }) =>
      path === buildPath("/")
        ? location.pathname === path
        : location.pathname === path ||
          location.pathname.startsWith(`${path}/`),
    )
    .map(({ key }) => key);

  return {
    items,
    selectedKeys,
    navigateTo: (routeId: string) => {
      const item = items.find(({ key }) => key === routeId);
      if (item) navigate(item.path);
    },
  };
};

export const useRouteBreadcrumbs = () => {
  const matches = useMatches();
  const { buildPath } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.routes,
  });
  const metadata = matches
    .map((match) => (match.handle as AppRouteHandle | undefined)?.routeMetadata)
    .filter((item): item is AppRouteMetadata => Boolean(item))
    .at(-1);

  if (metadata?.showInBreadcrumb !== true) return [];

  const chain: AppRouteMetadata[] = [];
  let current: AppRouteMetadata | undefined = metadata;
  while (current) {
    chain.unshift(current);
    const parentRoute: AppRouteConfig | undefined = current.breadcrumbParentId
      ? getAppRouteById(current.breadcrumbParentId)
      : undefined;
    current = parentRoute
      ? {
          id: parentRoute.id,
          titleKey: parentRoute.titleKey,
          layout: parentRoute.layout ?? "user",
          favicon: parentRoute.favicon ?? "/favicon.png",
          navigationIcon: parentRoute.navigationIcon,
          breadcrumbParentId: parentRoute.breadcrumbParentId,
          showInBreadcrumb: parentRoute.showInBreadcrumb === true,
          leftSide: parentRoute.leftSide ?? false,
          rightSide: parentRoute.rightSide ?? false,
          leftSideContent: parentRoute.leftSideContent,
          rightSideContent: parentRoute.rightSideContent,
          noPadding: parentRoute.noPadding ?? false,
        }
      : undefined;
  }

  return chain.map((item) => {
    const route = getAppRouteById(item.id);
    return {
      id: item.id,
      title: t(item.titleKey),
      path: route ? buildPath(getAppRoutePath(route)) : undefined,
    };
  });
};
