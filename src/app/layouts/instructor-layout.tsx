import { Outlet } from "react-router-dom";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks";
import { INSTRUCTOR_NAVIGATION_ROUTE_IDS } from "@/app/router/route-config";
import { DashboardShell } from "./_components/dashboard-shell";

export const InstructorLayout = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.layouts,
  });

  return (
    <DashboardShell
      navigationRouteIds={INSTRUCTOR_NAVIGATION_ROUTE_IDS}
      portalTitle={t("instructorPortal")}
    >
      <Outlet />
    </DashboardShell>
  );
};
