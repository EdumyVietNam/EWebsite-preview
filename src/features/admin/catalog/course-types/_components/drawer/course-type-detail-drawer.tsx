import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import type { CourseTypeResponse } from "@/entities/viewmodels/course-type-response";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Drawer } from "@/shared/components/drawer/drawer";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { EditPencil01Icon } from "@/shared/icons";
import { formatDate } from "@/shared/lib/i18n/formatters";
import { CourseTypeStatusBadge } from "../status/course-type-status-badge";
import styles from "./course-type-detail-drawer.module.scss";

interface CourseTypeDetailDrawerProps {
  viewId: number | null;
  onClose: () => void;
  onEdit: (record: CourseTypeResponse) => void;
}

const displayValue = (value: string | null | undefined) => value?.trim() || "-";

export const CourseTypeDetailDrawer = ({
  viewId,
  onClose,
  onEdit,
}: CourseTypeDetailDrawerProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourseTypes,
  });
  const { language } = useLocaleRouter();
  const detailQuery = useQuery(catCourseTypeQueryOptions.getById(viewId ?? 0));
  const detail = detailQuery.data;
  const displayDate = (value: string | null | undefined) =>
    value && !Number.isNaN(Date.parse(value)) ? formatDate(value, language) : "-";

  return (
    <Drawer onClose={onClose} open={viewId !== null} title={t("detailTitle")}>
      {detailQuery.isPending ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : detailQuery.isError ? (
        <ApiErrorState compact title={t("detailError")} error={detailQuery.error} isRetrying={detailQuery.isFetching} onRetry={() => void detailQuery.refetch()} />
      ) : detail ? (
        <div className={styles.detail}>
          <p>{t("detailDescription")}</p>
          <dl>
            <div><dt>{t("columns.id")}</dt><dd>{detail.id}</dd></div>
            <div><dt>{t("columns.code")}</dt><dd>{displayValue(detail.code)}</dd></div>
            <div><dt>{t("columns.name")}</dt><dd>{displayValue(detail.name)}</dd></div>
            <div><dt>{t("columns.description")}</dt><dd>{displayValue(detail.description)}</dd></div>
            <div><dt>{t("columns.status")}</dt><dd><CourseTypeStatusBadge status={detail.status} /></dd></div>
            <div><dt>{t("columns.createdAt")}</dt><dd>{displayDate(detail.createdAt)}</dd></div>
          </dl>
          <Button appearance="outline" onClick={() => onEdit(detail)}>
            <EditPencil01Icon aria-hidden focusable={false} />
            {t("actions.edit")}
          </Button>
        </div>
      ) : null}
    </Drawer>
  );
};
