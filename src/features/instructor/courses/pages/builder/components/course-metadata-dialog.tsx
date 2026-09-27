import { Form, type FormInstance } from "antd";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import type { CourseTypeResponse } from "@/entities/viewmodels/course-type-response";
import type { SubjectCategoryResponse } from "@/entities/viewmodels/subject-category-response";
import type { TagResponse } from "@/entities/viewmodels/tag-response";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { buildSubjectCategoryOptions } from "../../../hooks/course-catalog-options";
import {
  MIN_COURSE_PRICE,
  validateCoursePromotion,
} from "../../../hooks/course-pricing";
import type { CourseMetadataFormValues } from "../types";
import styles from "../course-builder.module.scss";

interface CourseMetadataDialogProps {
  course: CourseResponse;
  courseTypes: CourseTypeResponse[];
  courseTypesLoading: boolean;
  form: FormInstance<CourseMetadataFormValues>;
  onClose: () => void;
  onSubmit: (values: CourseMetadataFormValues) => void;
  open: boolean;
  saving: boolean;
  subjectCategories: SubjectCategoryResponse[];
  subjectCategoriesLoading: boolean;
  tags: TagResponse[];
  tagsLoading: boolean;
}

export const CourseMetadataDialog = ({
  course,
  courseTypes,
  courseTypesLoading,
  form,
  onClose,
  onSubmit,
  open,
  saving,
  subjectCategories,
  subjectCategoriesLoading,
  tags,
  tagsLoading,
}: CourseMetadataDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const isDraft = course.businessStatus === BusinessStatus.Draft;

  return (
    <Dialog
      open={open}
      width={720}
      title={
        isDraft
          ? t("builder.metadataDialog.editTitle")
          : t("builder.metadataDialog.priceTitle")
      }
      okText={t("builder.metadataDialog.save")}
      confirmLoading={saving}
      onCancel={onClose}
      onOk={() => form.submit()}
    >
      <Form<CourseMetadataFormValues>
        form={form}
        layout="vertical"
        onFinish={onSubmit}
      >
        {isDraft && (
          <>
            <Form.Item
              label={t("builder.metadataDialog.title")}
              name="title"
              rules={[{ required: true }]}
            >
              <AppInput
                placeholder={t("builder.metadataDialog.titlePlaceholder")}
              />
            </Form.Item>
            <Form.Item
              label={t("builder.metadataDialog.description")}
              name="description"
              rules={[{ required: true }]}
            >
              <AppInput.TextArea
                rows={4}
                placeholder={t(
                  "builder.metadataDialog.descriptionPlaceholder",
                )}
              />
            </Form.Item>
            <Form.Item
              label={t("builder.metadataDialog.courseType")}
              name="courseTypeId"
              rules={[
                {
                  required: true,
                  message: t("builder.metadataDialog.courseTypeRequired"),
                },
              ]}
            >
              <AppSelect
                loading={courseTypesLoading}
                placeholder={t("builder.metadataDialog.courseTypePlaceholder")}
                options={courseTypes.map((item) => ({
                  label: item.name,
                  value: item.id,
                }))}
              />
            </Form.Item>
            <div className={styles.priceFields}>
              <Form.Item
                label={t("builder.metadataDialog.subject")}
                name="subjectCategoryId"
                rules={[
                  {
                    required: true,
                    message: t("builder.metadataDialog.subjectRequired"),
                  },
                ]}
              >
                <AppSelect
                  loading={subjectCategoriesLoading}
                  placeholder={t("builder.metadataDialog.subjectPlaceholder")}
                  options={buildSubjectCategoryOptions(subjectCategories)}
                />
              </Form.Item>
              <Form.Item
                label={t("builder.metadataDialog.tag")}
                name="tagId"
                rules={[
                  {
                    required: true,
                    message: t("builder.metadataDialog.tagRequired"),
                  },
                ]}
              >
                <AppSelect
                  loading={tagsLoading}
                  placeholder={t("builder.metadataDialog.tagPlaceholder")}
                  options={tags.map((item) => ({
                    label: item.name,
                    value: item.id,
                  }))}
                />
              </Form.Item>
            </div>
          </>
        )}
        <div className={styles.priceFields}>
          <Form.Item
            label={t("builder.metadataDialog.price")}
            name="price"
            rules={[
              { required: true },
              {
                type: "number",
                min: MIN_COURSE_PRICE,
                message: t("create.fields.priceMin"),
              },
            ]}
          >
            <AppInputNumber
              step={1000}
              placeholder={t("builder.metadataDialog.pricePlaceholder")}
            />
          </Form.Item>
          <Form.Item
            dependencies={["price"]}
            label={t("builder.metadataDialog.promotionPrice")}
            name="promotionPrice"
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const error = validateCoursePromotion(
                    getFieldValue("price"),
                    value,
                  );
                  if (error === "notAllowed") {
                    return Promise.reject(
                      new Error(t("create.fields.promotionNotAllowed")),
                    );
                  }
                  if (error === "invalid") {
                    return Promise.reject(
                      new Error(t("create.fields.promotionInvalid")),
                    );
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <AppInputNumber
              min={0}
              step={1000}
              placeholder={t("builder.metadataDialog.promotionPlaceholder")}
            />
          </Form.Item>
        </div>
      </Form>
    </Dialog>
  );
};
