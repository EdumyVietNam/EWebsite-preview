import { Form, type FormInstance } from "antd";
import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  SectionFormFields,
  type SectionFormValues,
} from "../../../_components/course-form-fields";

interface CreateSectionDialogProps {
  form: FormInstance<SectionFormValues>;
  onClose: () => void;
  onSubmit: (values: SectionFormValues) => void;
  open: boolean;
  saving: boolean;
}

export const CreateSectionDialog = ({
  form,
  onClose,
  onSubmit,
  open,
  saving,
}: CreateSectionDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <Dialog
      open={open}
      width={560}
      title={t("builder.sectionDialog.title")}
      okText={t("builder.sectionDialog.confirm")}
      confirmLoading={saving}
      onCancel={onClose}
      onOk={() => form.submit()}
    >
      <Form<SectionFormValues>
        form={form}
        layout="vertical"
        onFinish={onSubmit}
      >
        <SectionFormFields />
      </Form>
    </Dialog>
  );
};
