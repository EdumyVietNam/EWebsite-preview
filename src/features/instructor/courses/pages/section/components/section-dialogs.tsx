import { Form, type FormInstance } from "antd";
import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  LessonFormFields,
  SectionFormFields,
  type LessonFormValues,
  type SectionFormValues,
} from "../../../_components/course-form-fields";

interface SectionDialogsProps {
  createLessonForm: FormInstance<LessonFormValues>;
  createLessonOpen: boolean;
  createLessonPending: boolean;
  deleteLessonOpen: boolean;
  deleteLessonPending: boolean;
  deleteSectionOpen: boolean;
  deleteSectionPending: boolean;
  editSectionForm: FormInstance<SectionFormValues>;
  editSectionOpen: boolean;
  editSectionPending: boolean;
  onCloseCreateLesson: () => void;
  onCloseDeleteLesson: () => void;
  onCloseDeleteSection: () => void;
  onCloseEditSection: () => void;
  onCreateLesson: (values: LessonFormValues) => void;
  onDeleteLesson: () => void;
  onDeleteSection: () => void;
  onEditSection: (values: SectionFormValues) => void;
  sectionTitle: string;
}

export const SectionDialogs = ({
  createLessonForm,
  createLessonOpen,
  createLessonPending,
  deleteLessonOpen,
  deleteLessonPending,
  deleteSectionOpen,
  deleteSectionPending,
  editSectionForm,
  editSectionOpen,
  editSectionPending,
  onCloseCreateLesson,
  onCloseDeleteLesson,
  onCloseDeleteSection,
  onCloseEditSection,
  onCreateLesson,
  onDeleteLesson,
  onDeleteSection,
  onEditSection,
  sectionTitle,
}: SectionDialogsProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <>
      <Dialog
        open={createLessonOpen}
        width={560}
        title={t("section.createLessonDialog.title")}
        okText={t("section.createLessonDialog.confirm")}
        confirmLoading={createLessonPending}
        onCancel={onCloseCreateLesson}
        onOk={() => createLessonForm.submit()}
      >
        <Form<LessonFormValues>
          form={createLessonForm}
          layout="vertical"
          onFinish={onCreateLesson}
        >
          <LessonFormFields />
        </Form>
      </Dialog>
      <Dialog
        open={editSectionOpen}
        width={560}
        title={t("section.editDialog.title")}
        okText={t("section.editDialog.confirm")}
        confirmLoading={editSectionPending}
        onCancel={onCloseEditSection}
        onOk={() => editSectionForm.submit()}
      >
        <Form<SectionFormValues>
          form={editSectionForm}
          layout="vertical"
          onFinish={onEditSection}
        >
          <SectionFormFields mode="edit" />
        </Form>
      </Dialog>
      <Dialog
        open={deleteLessonOpen}
        title={t("section.deleteLessonDialog.title")}
        okText={t("section.deleteLessonDialog.confirm")}
        okButtonProps={{ danger: true }}
        confirmLoading={deleteLessonPending}
        onCancel={onCloseDeleteLesson}
        onOk={onDeleteLesson}
      >
        {t("section.deleteLessonDialog.description")}
      </Dialog>
      <Dialog
        open={deleteSectionOpen}
        title={t("section.deleteDialog.title")}
        okText={t("section.deleteDialog.confirm")}
        okButtonProps={{ danger: true }}
        confirmLoading={deleteSectionPending}
        onCancel={onCloseDeleteSection}
        onOk={onDeleteSection}
      >
        {t("section.deleteDialog.description", { title: sectionTitle })}
      </Dialog>
    </>
  );
};
