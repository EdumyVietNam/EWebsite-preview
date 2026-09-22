import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { InstructorRequestStatus } from "../request-status";
import styles from "./instructor-request-status-badge.module.scss";

interface InstructorRequestStatusBadgeProps {
  status: number;
}

export const InstructorRequestStatusBadge = ({
  status,
}: InstructorRequestStatusBadgeProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminInstructorRequests,
  });
  const variant =
    status === InstructorRequestStatus.Pending
      ? "pending"
      : status === InstructorRequestStatus.Approved
        ? "approved"
        : status === InstructorRequestStatus.Rejected
          ? "rejected"
          : "unknown";

  return (
    <span className={`${styles.badge} ${styles[variant]}`}>
      {t(`status.${variant}`)}
    </span>
  );
};
