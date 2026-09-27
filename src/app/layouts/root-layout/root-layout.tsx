import { Outlet } from "react-router-dom";
import { Suspense, type FC } from "react";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { RouteHead } from "@/app/router/config/route-head";
import { ScrollToTop } from "@/app/router/config/scroll-to-top";

export const RootLayout: FC = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  });

  return (
    <>
      <ScrollToTop />
      <RouteHead />
      <Suspense
        fallback={
          <div className="flex h-screen items-center justify-center">
            {t("loading")}
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </>
  );
};
