import { useMutation, useQuery } from "@tanstack/react-query";
import { Form } from "antd";
import type { CreateExamRequest } from "@/entities/dtos/create-exam-request";
import { examApi } from "@/entities/apis/course-module/exam.api";
import { catExamCategoryQueryOptions } from "@/entities/queries/system-module/cat-exam-category.query";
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
import {
  MIN_EXAM_PRICE,
  validateExamPromotion,
} from "../../hooks/exam-pricing";
import styles from "../exam-management.module.scss";

const InstructorExamCreatePage = () => {
  const [form] = Form.useForm<CreateExamRequest>();
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams,
  });
  const categories = useQuery(catExamCategoryQueryOptions.getActive());
  const create = useMutation({
    mutationFn: (payload: CreateExamRequest) => examApi.create(payload),
  });
  return (
    <section className={styles.page}>
      <button
        className={styles.back}
        type="button"
        onClick={() => navigate(buildPath("/instructor-panel/exams"))}
      >
        ← {t("common.back")}
      </button>
      <header className={styles.heading}>
        <span>{t("create.eyebrow")}</span>
        <h1>{t("create.title")}</h1>
        <p>{t("create.description")}</p>
      </header>
      <div className={styles.editorGrid}>
        <Form<CreateExamRequest>
          className={styles.formCard}
          form={form}
          layout="vertical"
          initialValues={{
            durationMinutes: 60,
            questionsPerAttempt: 10,
            price: MIN_EXAM_PRICE,
            passingScore: 5,
          }}
          onFinish={(values) =>
            create.mutate(values, {
              onSuccess: (exam) => {
                toast.success(t("create.created"));
                navigate(buildPath(`/instructor-panel/exams/${exam.id}`));
              },
              onError: (error) => toast.error(getApiError(error).message),
            })
          }
        >
          <div className={styles.sectionTitle}>
            <span>01</span>
            <div>
              <h2>{t("create.basic")}</h2>
              <p>{t("create.basicHint")}</p>
            </div>
          </div>
          <Form.Item
            label={t("fields.title")}
            name="title"
            rules={[
              { required: true, message: t("validation.title") },
              { min: 8, message: t("validation.titleMin") },
            ]}
          >
            <AppInput
              maxLength={160}
              showCount
              placeholder={t("placeholders.title")}
            />
          </Form.Item>
          <Form.Item
            label={t("fields.description")}
            name="description"
            rules={[{ required: true, message: t("validation.description") }]}
          >
            <AppInput.TextArea
              autoSize={{ minRows: 5, maxRows: 10 }}
              maxLength={2000}
              showCount
              placeholder={t("placeholders.description")}
            />
          </Form.Item>
          <div className={styles.threeColumns}>
            <Form.Item
              label={t("fields.category")}
              name="examCategoryId"
              rules={[{ required: true, message: t("validation.category") }]}
            >
              <AppSelect
                loading={categories.isLoading}
                placeholder={t("placeholders.category")}
                options={(categories.data ?? []).map((item) => ({
                  label: item.name,
                  value: item.id,
                }))}
              />
            </Form.Item>
            <Form.Item
              label={t("fields.duration")}
              name="durationMinutes"
              rules={[{ required: true, message: t("validation.duration") }]}
            >
              <AppInputNumber
                min={1}
                placeholder={t("placeholders.duration")}
              />
            </Form.Item>
            <Form.Item
              label={t("fields.questionsPerAttempt")}
              name="questionsPerAttempt"
              rules={[
                {
                  required: true,
                  message: t("validation.questionsPerAttempt"),
                },
              ]}
            >
              <AppInputNumber
                min={1}
                precision={0}
                placeholder={t("placeholders.questionsPerAttempt")}
              />
            </Form.Item>
          </div>
          <div className={styles.threeColumns}>
            <Form.Item
              label={t("fields.price")}
              name="price"
              rules={[
                { required: true, message: t("validation.priceRequired") },
                {
                  type: "number",
                  min: MIN_EXAM_PRICE,
                  message: t("validation.priceMin"),
                },
              ]}
            >
              <AppInputNumber
                min={0}
                step={1000}
                placeholder={t("placeholders.price")}
              />
            </Form.Item>
            <Form.Item
              dependencies={["price"]}
              label={t("fields.promotionPrice")}
              name="promotionPrice"
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    const error = validateExamPromotion(
                      getFieldValue("price"),
                      value,
                    );
                    if (error === "notAllowed")
                      return Promise.reject(
                        new Error(t("validation.promotionNotAllowed")),
                      );
                    if (error === "invalid")
                      return Promise.reject(
                        new Error(t("validation.promotionInvalid")),
                      );
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <AppInputNumber
                min={0}
                step={1000}
                placeholder={t("placeholders.promotion")}
              />
            </Form.Item>
            <Form.Item label={t("fields.passingScore")} name="passingScore">
              <AppInputNumber
                min={0}
                max={10}
                step={0.5}
                placeholder={t("placeholders.passing")}
              />
            </Form.Item>
          </div>
          <div className={styles.formActions}>
            <Button
              appearance="outline"
              onClick={() => navigate(buildPath("/instructor-panel/exams"))}
            >
              {t("common.cancel")}
            </Button>
            <Button
              appearance="primary"
              className={styles.primaryButton}
              htmlType="submit"
              loading={create.isPending}
            >
              {t("create.submit")} <ArrowRightMDIcon />
            </Button>
          </div>
        </Form>
        <aside className={styles.guide}>
          <strong>{t("create.guideTitle")}</strong>
          <ol>
            <li>{t("create.guide1")}</li>
            <li>{t("create.guide2")}</li>
            <li>{t("create.guide3")}</li>
          </ol>
          <p>{t("create.guideHint")}</p>
        </aside>
      </div>
    </section>
  );
};

export default InstructorExamCreatePage;
