import { useEffect } from "react";
import { useMatches } from "react-router-dom";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { DEFAULT_ROUTE_FAVICON } from "../route-config";
import type { AppRouteHandle, AppRouteMetadata } from "./route-types";

const APP_NAME = "Edumy";

const getRouteMetadata = (handle: unknown) =>
  (handle as AppRouteHandle | undefined)?.routeMetadata;

const useCurrentRouteMetadata = (): AppRouteMetadata | undefined => {
  const matches = useMatches();

  return matches
    .map((match) => getRouteMetadata(match.handle))
    .filter((metadata): metadata is AppRouteMetadata => Boolean(metadata))
    .at(-1);
};

export const RouteHead = () => {
  const metadata = useCurrentRouteMetadata();
  const { t, i18n } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.routes,
  });
  const language = i18n.resolvedLanguage ?? i18n.language;

  useEffect(() => {
    if (!metadata) return;

    document.title = `${APP_NAME} | ${t(metadata.titleKey)}`;

    const favicon =
      document.querySelector<HTMLLinkElement>('link[rel~="icon"]') ??
      document.head.appendChild(document.createElement("link"));
    favicon.rel = "icon";
    favicon.href = metadata.favicon || DEFAULT_ROUTE_FAVICON;
  }, [language, metadata, t]);

  return null;
};
