import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Form } from "antd";
import type { CreateCourseRequest } from "@/entities/dtos/create-course-request";
import { courseMutationOptions } from "@/entities/queries/course-module/course.query";
import { catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import { catSubjectCategoryQueryOptions } from "@/entities/queries/system-module/cat-subject-category.query";
import { catTagQueryOptions } from "@/entities/queries/system-module/cat-tag.query";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { AppSelect } from "@/shared/components/select/app-select";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ArrowRightMDIcon } from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseBackButton } from "../_components/course-back-button";
import { buildSubjectCategoryOptions } from "../lib/course-catalog-options";
import styles from "./course-editor.module.scss";

const InstructorCourseCreatePage = () => {
  const [form] = Form.useForm<CreateCourseRequest>();
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const queryClient = useQueryClient();
  const courseTypes = useQuery(catCourseTypeQueryOptions.getActive());
  const subjectCategories = useQuery(
    catSubjectCategoryQueryOptions.getActive(),
  );
  const tags = useQuery(catTagQueryOptions.getActive());
  const create = useMutation(courseMutationOptions.create(queryClient));

  const handleSubmit = (values: CreateCourseRequest) => {
    create.mutate(values, {
      onSuccess: (course) => {
        toast.success(t("create.created"));
        navigate(buildPath(`/instructor-panel/courses/${course.id}`));
      },
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  return (
    <section className={styles.page}>
      <CourseBackButton
        onClick={() => navigate(buildPath("/instructor-panel/courses"))}
      >
        {t("common.backToCourses")}
      </CourseBackButton>
      <div className={styles.heading}>
        <span>{t("create.eyebrow")}</span>
        <h1>{t("create.title")}</h1>
        <p>{t("create.description")}</p>
      </div>
      <div className={styles.editorGrid}>
        <Form<CreateCourseRequest>
          className={styles.formCard}
          form={form}
          initialValues={{ price: 100000 }}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <div className={styles.sectionTitle}>
            <span>01</span>
            <div>
              <h2>{t("create.basicTitle")}</h2>
              <p>{t("create.basicDescription")}</p>
            </div>
          </div>
          <Form.Item
            label={t("create.fields.title")}
            name="title"
            rules={[
              { required: true, message: t("create.fields.titleRequired") },
              { min: 8, message: t("create.fields.titleMin") },
            ]}
          >
            <AppInput
              maxLength={160}
              placeholder={t("create.fields.titlePlaceholder")}
              showCount
            />
          </Form.Item>
          <Form.Item
            label={t("create.fields.description")}
            name="description"
            rules={[
              {
                required: true,
                message: t("create.fields.descriptionRequired"),
              },
              { min: 30, message: t("create.fields.descriptionMin") },
            ]}
          >
            <AppInput.TextArea
              autoSize={{ minRows: 5, maxRows: 10 }}
              maxLength={2000}
              placeholder={t("create.fields.descriptionPlaceholder")}
              showCount
            />
          </Form.Item>
          <Form.Item
            label={t("create.fields.courseType")}
            name="courseTypeId"
            rules={[
              {
                required: true,
                message: t("create.fields.courseTypeRequired"),
              },
            ]}
          >
            <AppSelect
              loading={courseTypes.isLoading}
              placeholder={t("create.fields.courseTypePlaceholder")}
              options={(courseTypes.data ?? []).map((item) => ({
                label: item.name,
                value: item.id,
              }))}
            />
          </Form.Item>
          <div className={styles.twoColumns}>
            <Form.Item
              label={t("create.fields.subject")}
              name="subjectCategoryId"
              rules={[
                {
                  required: true,
                  message: t("create.fields.subjectRequired"),
                },
              ]}
            >
              <AppSelect
                loading={subjectCategories.isLoading}
                placeholder={t("create.fields.subjectPlaceholder")}
                options={buildSubjectCategoryOptions(
                  subjectCategories.data ?? [],
                )}
              />
            </Form.Item>
            <Form.Item
              label={t("create.fields.tag")}
              name="tagId"
              rules={[
                {
                  required: true,
                  message: t("create.fields.tagRequired"),
                },
              ]}
            >
              <AppSelect
                loading={tags.isLoading}
                placeholder={t("create.fields.tagPlaceholder")}
                options={(tags.data ?? []).map((item) => ({
                  label: item.name,
                  value: item.id,
                }))}
              />
            </Form.Item>
          </div>
          <div className={styles.twoColumns}>
            <Form.Item
              label={t("create.fields.price")}
              name="price"
              rules={[
                { required: true, message: t("create.fields.priceRequired") },
                {
                  type: "number",
                  min: 1000,
                  message: t("create.fields.priceMin"),
                },
              ]}
            >
              <AppInputNumber
                min={1000}
                step={1000}
                placeholder={t("create.fields.pricePlaceholder")}
              />
            </Form.Item>
            <Form.Item
              dependencies={["price"]}
              label={t("create.fields.promotionPrice")}
              name="promotionPrice"
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (
                      value == null ||
                      (value >= 0 && value < Number(getFieldValue("price")))
                    ) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        t("create.fields.promotionInvalid"),
                      ),
                    );
                  },
                }),
              ]}
            >
              <AppInputNumber
                min={0}
                step={1000}
                placeholder={t("create.fields.promotionPlaceholder")}
              />
            </Form.Item>
          </div>
          <div className={styles.formActions}>
            <Button
              appearance="outline"
              onClick={() => navigate(buildPath("/instructor-panel/courses"))}
            >
              {t("create.cancel")}
            </Button>
            <Button
              appearance="primary"
              htmlType="submit"
              loading={create.isPending}
            >
              {t("create.submit")} <ArrowRightMDIcon />
            </Button>
          </div>
        </Form>
        <aside className={styles.guide}>
          <strong>{t("create.guide.title")}</strong>
          <ol>
            <li className={styles.current}>
              {t("create.guide.information")}
            </li>
            <li>{t("create.guide.sections")}</li>
            <li>{t("create.guide.lessons")}</li>
            <li>{t("create.guide.review")}</li>
          </ol>
          <p>{t("create.guide.description")}</p>
        </aside>
      </div>
    </section>
  );
};

export default InstructorCourseCreatePage;
