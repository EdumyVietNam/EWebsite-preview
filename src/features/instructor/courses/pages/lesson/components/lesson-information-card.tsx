import { Form, type FormInstance } from "antd";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { SaveIcon } from "@/shared/icons";
import {
  LessonFormFields,
  type LessonFormValues,
} from "../../../_components/course-form-fields";
import styles from "../course-lesson.module.scss";

interface LessonInformationCardProps {
  editable: boolean;
  form: FormInstance<LessonFormValues>;
  initialValues: LessonFormValues;
  onSubmit: (values: LessonFormValues) => void;
  saving: boolean;
}

export const LessonInformationCard = ({
  editable,
  form,
  initialValues,
  onSubmit,
  saving,
}: LessonInformationCardProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <Form<LessonFormValues>
      className={`${styles.card} ${styles.informationCard}`}
      disabled={!editable}
      form={form}
      initialValues={initialValues}
      layout="vertical"
      onFinish={onSubmit}
    >
      <div className={styles.cardHeading}>
        <span>01</span>
        <div>
          <h2>{t("lesson.information.title")}</h2>
          <p>{t("lesson.information.description")}</p>
        </div>
      </div>
      <LessonFormFields compact />
      {editable && (
        <Button
          block
          appearance="primary"
          htmlType="submit"
          icon={<SaveIcon />}
          loading={saving}
        >
          {t("lesson.information.save")}
        </Button>
      )}
    </Form>
  );
};
