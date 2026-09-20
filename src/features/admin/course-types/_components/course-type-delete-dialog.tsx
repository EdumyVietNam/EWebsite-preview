import type { CourseTypeResponse } from "@/entities/viewmodels";
import { Dialog } from "@/shared/components";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks";

interface CourseTypeDeleteDialogProps {
  record: CourseTypeResponse | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const CourseTypeDeleteDialog = ({
  record,
  busy,
  onCancel,
  onConfirm,
}: CourseTypeDeleteDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourseTypes,
  });

  return (
    <Dialog
      okButtonProps={{ danger: true, loading: busy }}
      okText={t("confirmDelete")}
      onCancel={onCancel}
      onOk={onConfirm}
      open={Boolean(record)}
      title={t("deleteTitle")}
    >
      <p>{t("deleteDescription", { name: record?.name || "-" })}</p>
    </Dialog>
  );
};
