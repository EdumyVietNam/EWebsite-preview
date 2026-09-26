import { Form } from "antd";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { AppSelect } from "@/shared/components/select/app-select";
import { LessonType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  EDITABLE_LESSON_TYPES,
  LESSON_TYPE_KEYS,
} from "../hooks/course-content-options";
import styles from "./course-form-fields.module.scss";

export interface SectionFormValues {
  title: string;
  description?: string;
  order: number;
}

export interface LessonFormValues {
  title: string;
  type: LessonType;
  duration?: number | null;
  order: number;
}

interface SectionFormFieldsProps {
  mode?: "create" | "edit";
}

export const SectionFormFields = ({
  mode = "create",
}: SectionFormFieldsProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <>
      <Form.Item
        label={t("forms.section.title")}
        name="title"
        rules={[
          {
            required: true,
            whitespace: true,
            max: 255,
            message: t("forms.section.titleInvalid"),
          },
        ]}
      >
        <AppInput
          maxLength={255}
          placeholder={t(
            mode === "edit"
              ? "forms.section.titleEditPlaceholder"
              : "forms.section.titlePlaceholder",
          )}
        />
      </Form.Item>
      <Form.Item
        extra={t("forms.section.orderHint")}
        label={t("forms.section.order")}
        name="order"
        rules={[
          { required: true, message: t("forms.section.orderRequired") },
          {
            type: "integer",
            min: 1,
            max: 9999,
            message: t("forms.section.orderInvalid"),
          },
        ]}
      >
        <AppInputNumber
          min={1}
          max={9999}
          precision={0}
          placeholder={t("forms.section.orderPlaceholder")}
        />
      </Form.Item>
      <Form.Item label={t("forms.section.description")} name="description">
        <AppInput.TextArea
          rows={3}
          placeholder={t("forms.section.descriptionPlaceholder")}
        />
      </Form.Item>
    </>
  );
};

interface LessonFormFieldsProps {
  compact?: boolean;
}

export const LessonFormFields = ({
  compact = false,
}: LessonFormFieldsProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const orderAndDuration = (
    <>
      <Form.Item
        extra={compact ? undefined : t("forms.lesson.orderHint")}
        label={t("forms.lesson.order")}
        name="order"
        rules={[
          { required: true, message: t("forms.lesson.orderRequired") },
          {
            type: "integer",
            min: 1,
            max: 9999,
            message: t("forms.lesson.orderInvalid"),
          },
        ]}
      >
        <AppInputNumber
          min={1}
          max={9999}
          precision={0}
          placeholder={t("forms.lesson.orderPlaceholder")}
        />
      </Form.Item>
      <Form.Item
        label={t("forms.lesson.duration")}
        name="duration"
        rules={[
          {
            type: "integer",
            min: 1,
            max: 600,
            message: t("forms.lesson.durationInvalid"),
          },
        ]}
      >
        <AppInputNumber
          min={1}
          max={600}
          precision={0}
          placeholder={t("forms.lesson.durationPlaceholder")}
        />
      </Form.Item>
    </>
  );

  return (
    <>
      <Form.Item
        label={t("forms.lesson.title")}
        name="title"
        rules={[
          {
            required: true,
            whitespace: true,
            max: 255,
            message: t("forms.lesson.titleInvalid"),
          },
        ]}
      >
        <AppInput
          maxLength={255}
          placeholder={t("forms.lesson.titlePlaceholder")}
        />
      </Form.Item>
      <Form.Item
        label={t("forms.lesson.type")}
        name="type"
        rules={[{ required: true, message: t("forms.lesson.typeRequired") }]}
      >
        <AppSelect
          placeholder={t("forms.lesson.typePlaceholder")}
          options={EDITABLE_LESSON_TYPES.map((value) => ({
            value,
            label: t(`contentTypes.${LESSON_TYPE_KEYS[value]}`),
          }))}
        />
      </Form.Item>
      {compact ? (
        <div className={styles.inlineFields}>{orderAndDuration}</div>
      ) : (
        orderAndDuration
      )}
    </>
  );
};
