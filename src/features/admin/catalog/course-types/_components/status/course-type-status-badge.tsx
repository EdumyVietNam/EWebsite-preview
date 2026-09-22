import { GeneralStatus, type GeneralStatus as GeneralStatusValue } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import styles from "./course-type-status-badge.module.scss";

interface CourseTypeStatusBadgeProps {
  status: GeneralStatusValue;
}

export const CourseTypeStatusBadge = ({ status }: CourseTypeStatusBadgeProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourseTypes,
  });

  if (status === GeneralStatus.Active) {
    return <span className={styles.activeBadge}>{t("status.active")}</span>;
  }

  if (status === GeneralStatus.InActive) {
    return <span className={styles.inactiveBadge}>{t("status.inactive")}</span>;
  }

  return <span>-</span>;
};
