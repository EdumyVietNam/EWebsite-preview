import { Form } from "antd";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { AppSelect } from "@/shared/components/select/app-select";
import { LessonType } from "@/shared/constants";
import { LESSON_TYPE_OPTIONS } from "../lib/course-content-options";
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
  titlePlaceholder?: string;
}

export const SectionFormFields = ({
  titlePlaceholder = "Ví dụ: Làm quen với nền tảng",
}: SectionFormFieldsProps) => (
  <>
    <Form.Item
      label="Tên chương"
      name="title"
      rules={[
        {
          required: true,
          whitespace: true,
          max: 255,
          message: "Tên chương phải có từ 1 đến 255 ký tự",
        },
      ]}
    >
      <AppInput maxLength={255} placeholder={titlePlaceholder} />
    </Form.Item>
    <Form.Item
      extra="Số nhỏ hơn sẽ được hiển thị trước."
      label="Thứ tự hiển thị"
      name="order"
      rules={[
        { required: true, message: "Vui lòng nhập thứ tự chương" },
        {
          type: "integer",
          min: 1,
          max: 9999,
          message: "Thứ tự phải là số nguyên từ 1 đến 9999",
        },
      ]}
    >
      <AppInputNumber
        min={1}
        max={9999}
        precision={0}
        placeholder="Ví dụ: 1"
      />
    </Form.Item>
    <Form.Item label="Mô tả" name="description">
      <AppInput.TextArea
        rows={3}
        placeholder="Mục tiêu và nội dung chính của chương"
      />
    </Form.Item>
  </>
);

interface LessonFormFieldsProps {
  compact?: boolean;
}

export const LessonFormFields = ({ compact = false }: LessonFormFieldsProps) => {
  const orderAndDuration = (
    <>
      <Form.Item
        extra={compact ? undefined : "Số nhỏ hơn sẽ được hiển thị trước."}
        label="Thứ tự hiển thị"
        name="order"
        rules={[
          { required: true, message: "Vui lòng nhập thứ tự bài học" },
          {
            type: "integer",
            min: 1,
            max: 9999,
            message: "Thứ tự phải là số nguyên từ 1 đến 9999",
          },
        ]}
      >
        <AppInputNumber
          min={1}
          max={9999}
          precision={0}
          placeholder="Ví dụ: 1"
        />
      </Form.Item>
      <Form.Item
        label="Thời lượng dự kiến (phút)"
        name="duration"
        rules={[
          {
            type: "integer",
            min: 1,
            max: 600,
            message: "Thời lượng phải là số nguyên từ 1 đến 600 phút",
          },
        ]}
      >
        <AppInputNumber
          min={1}
          max={600}
          precision={0}
          placeholder="Ví dụ: 15"
        />
      </Form.Item>
    </>
  );

  return (
    <>
      <Form.Item
        label="Tên bài học"
        name="title"
        rules={[
          {
            required: true,
            whitespace: true,
            max: 255,
            message: "Tên bài học phải có từ 1 đến 255 ký tự",
          },
        ]}
      >
        <AppInput maxLength={255} placeholder="Nhập tên bài học" />
      </Form.Item>
      <Form.Item
        label="Loại nội dung"
        name="type"
        rules={[{ required: true, message: "Vui lòng chọn loại nội dung" }]}
      >
        <AppSelect
          placeholder="Chọn loại nội dung"
          options={[...LESSON_TYPE_OPTIONS]}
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
