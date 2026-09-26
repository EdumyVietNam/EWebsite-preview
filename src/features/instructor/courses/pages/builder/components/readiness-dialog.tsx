import { Alert } from "antd";
import type { CourseReadinessResponse } from "@/entities/apis/course-module/course.api";
import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";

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

  return (
    <Dialog
      open={open}
      title={t("builder.readinessDialog.title")}
      okText={t("builder.readinessDialog.confirm")}
      okButtonProps={{ disabled: !data?.isReady }}
      confirmLoading={submitting}
      onCancel={onClose}
      onOk={onSubmit}
    >
      {checking ? (
        t("builder.readinessDialog.checking")
      ) : data?.isReady ? (
        <Alert
          showIcon
          type="success"
          message={t("builder.readinessDialog.ready")}
          description={t("builder.readinessDialog.readyDescription")}
        />
      ) : (
        <Alert
          showIcon
          type="warning"
          message={t("builder.readinessDialog.incomplete")}
          description={
            <ul>
              {(data?.violations ?? []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          }
        />
      )}
    </Dialog>
  );
};
