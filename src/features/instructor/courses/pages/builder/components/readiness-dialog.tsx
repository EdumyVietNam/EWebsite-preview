import { Spin } from "antd";
import type { CourseReadinessResponse } from "@/entities/apis/course-module/course.api";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CheckIcon, CircleWarningIcon } from "@/shared/icons";
import styles from "./readiness-dialog.module.scss";

interface ReadinessDialogProps {
  checking: boolean;
  data?: CourseReadinessResponse;
  onClose: () => void;
  onSubmit: () => void;
  open: boolean;
  submitting: boolean;
}

export const ReadinessDialog = ({
  checking,
  data,
  onClose,
  onSubmit,
  open,
  submitting,
}: ReadinessDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const { t: commonT } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  });

  const violations = data?.violations ?? [];

  return (
    <Dialog
      open={open}
      width={540}
      rootClassName={styles.dialog}
      title={t("builder.readinessDialog.title")}
      closable={!submitting}
      keyboard={!submitting}
      maskClosable={!submitting}
      onCancel={onClose}
      footer={
        <div className={styles.footer}>
          <Button
            appearance="outline"
            disabled={submitting}
            onClick={onClose}
          >
            {commonT("components.dialog.cancel")}
          </Button>
          <Button
            appearance="primary"
            disabled={checking || !data?.isReady}
            loading={submitting}
            onClick={onSubmit}
          >
            {t("builder.readinessDialog.confirm")}
          </Button>
        </div>
      }
    >
      <p className={styles.description}>
        {t("builder.readinessDialog.description")}
      </p>

      {checking ? (
        <div className={styles.loading} role="status" aria-live="polite">
          <Spin size="small" />
          <span>{t("builder.readinessDialog.checking")}</span>
        </div>
      ) : data?.isReady ? (
        <section
          className={`${styles.statusPanel} ${styles.success}`}
          aria-live="polite"
        >
          <span className={styles.statusIcon} aria-hidden="true">
            <CheckIcon focusable={false} />
          </span>
          <div>
            <h3>{t("builder.readinessDialog.ready")}</h3>
            <p>{t("builder.readinessDialog.readyDescription")}</p>
          </div>
        </section>
      ) : (
        <section
          className={`${styles.statusPanel} ${styles.warning}`}
          aria-live="polite"
        >
          <span className={styles.statusIcon} aria-hidden="true">
            <CircleWarningIcon focusable={false} />
          </span>
          <div>
            <h3>{t("builder.readinessDialog.incomplete")}</h3>
            {violations.length > 0 && (
              <ul>
                {violations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </Dialog>
  );
};
