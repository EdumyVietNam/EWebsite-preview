import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import type { CreateCourseTypeRequest } from "@/entities/dtos";
import type { CourseTypeResponse } from "@/entities/viewmodels";
import { Button, Dialog } from "@/shared/components";
import { GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks";
import styles from "./course-type-editor-dialog.module.scss";

export type CourseTypeEditorState =
  | { mode: "create" }
  | { mode: "edit"; record: CourseTypeResponse };

interface FormValues {
  code: string;
  name: string;
  description: string;
  status: typeof GeneralStatus.Active | typeof GeneralStatus.InActive;
}

interface CourseTypeEditorDialogProps {
  editor: CourseTypeEditorState;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: CreateCourseTypeRequest) => Promise<boolean>;
}

export const CourseTypeEditorDialog = ({
  editor,
  busy,
  onClose,
  onSave,
}: CourseTypeEditorDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourseTypes,
  });
  const record = editor.mode === "edit" ? editor.record : null;
  const schema = z.object({
    code: z.string().trim().min(1, t("validation.codeRequired")).max(50, t("validation.codeTooLong")),
    name: z.string().trim().min(1, t("validation.nameRequired")).max(255, t("validation.nameTooLong")),
    description: z.string(),
    status: z.union([z.literal(GeneralStatus.Active), z.literal(GeneralStatus.InActive)]),
  });
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: record?.code ?? "",
      name: record?.name ?? "",
      description: record?.description ?? "",
      status: record?.status === GeneralStatus.InActive ? GeneralStatus.InActive : GeneralStatus.Active,
    },
  });
  const status = useWatch({ control, name: "status" });
  const save = handleSubmit(async (values) => {
    const success = await onSave({
      id: record?.id,
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim() || null,
      status: values.status,
      createdAt: record?.createdAt ?? new Date().toISOString(),
    });
    if (success) onClose();
  });

  return (
    <Dialog
      footer={null}
      onCancel={busy ? undefined : onClose}
      open
      rootClassName={styles.editorDialog}
      title={t(editor.mode === "edit" ? "editTitle" : "createTitle")}
      width={520}
    >
      <p className={styles.dialogIntro}>{t("formDescription")}</p>
      <form className={styles.form} noValidate onSubmit={(event) => void save(event)}>
        <div className={styles.field}>
          <label htmlFor="course-type-code">{t("columns.code")} <span aria-hidden="true">*</span></label>
          <input
            aria-describedby={errors.code ? "course-type-code-error" : undefined}
            aria-invalid={Boolean(errors.code)}
            autoComplete="off"
            id="course-type-code"
            maxLength={50}
            placeholder={t("codePlaceholder")}
            {...register("code")}
          />
          {errors.code && <small id="course-type-code-error">{errors.code.message}</small>}
        </div>
        <div className={styles.field}>
          <label htmlFor="course-type-name">{t("columns.name")} <span aria-hidden="true">*</span></label>
          <input
            aria-describedby={errors.name ? "course-type-name-error" : undefined}
            aria-invalid={Boolean(errors.name)}
            id="course-type-name"
            maxLength={255}
            placeholder={t("namePlaceholder")}
            {...register("name")}
          />
          {errors.name && <small id="course-type-name-error">{errors.name.message}</small>}
        </div>
        <div className={styles.field}>
          <label htmlFor="course-type-description">{t("columns.description")}</label>
          <textarea
            id="course-type-description"
            placeholder={t("descriptionPlaceholder")}
            rows={4}
            {...register("description")}
          />
        </div>
        {record && (
          <div className={styles.statusControl}>
            <button
              aria-checked={status === GeneralStatus.Active}
              aria-label={t("columns.status")}
              className={styles.statusSwitch}
              data-checked={status === GeneralStatus.Active}
              disabled={busy}
              onClick={() => setValue("status", status === GeneralStatus.Active ? GeneralStatus.InActive : GeneralStatus.Active, { shouldDirty: true })}
              role="switch"
              type="button"
            >
              <span className={styles.switchText}>{status === GeneralStatus.Active ? "ON" : "OFF"}</span>
              <span aria-hidden="true" className={styles.switchThumb} />
            </button>
          </div>
        )}
        <div className={styles.dialogActions}>
          <Button disabled={busy} onClick={onClose}>{t("cancel")}</Button>
          <Button appearance="primary" htmlType="submit" loading={busy}>
            {t(editor.mode === "edit" ? "save" : "create")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
