import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Form } from "antd";
import type { CreateExamRequest } from "@/entities/dtos/create-exam-request";
import { examApi } from "@/entities/apis/course-module/exam.api";
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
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
import { MIN_EXAM_PRICE, validateExamPromotion } from "../hooks/exam-pricing";

interface ExamBasicFormProps {
  attachedCourseId?: number | null;
  submitLabel?: string;
  cancelLabel?: string;
  hideGuide?: boolean;
  onCreated?: (examId: number) => void;
  onCancel?: () => void;
  formClassName?: string;
}

export const ExamBasicForm = ({
  attachedCourseId = null,
  submitLabel,
  cancelLabel,
  hideGuide = false,
  onCreated,
  onCancel,
  formClassName,
}: ExamBasicFormProps) => {
  const [form] = Form.useForm<CreateExamRequest>();
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams,
  });
  const client = useQueryClient();
  const categories = useQuery(catExamCategoryQueryOptions.getActive());
  const attachedCourse = useQuery({
    ...courseQueryOptions.getInstructorById(attachedCourseId ?? 0),
    enabled: attachedCourseId != null,
  });
  const create = useMutation({
    mutationFn: (payload: CreateExamRequest) => examApi.create(payload),
    onSuccess: async (exam) => {
      toast.success(t("create.created"));
      await client.invalidateQueries({
        queryKey: ["course", "exams"],
      });
      if (onCreated) {
        onCreated(exam.id);
        return;
      }
      navigate(buildPath(`/instructor-panel/exams/${exam.id}`));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const coursePrice = attachedCourse.data?.price ?? null;
  useEffect(() => {
    if (attachedCourseId != null && coursePrice != null) {
      form.setFieldsValue({ price: coursePrice } as Partial<CreateExamRequest>);
    }
  }, [attachedCourseId, coursePrice, form]);

  return (
    <div>
      <div style={hideGuide ? undefined : { display: "grid", gap: 16 }}>
        <Form<CreateExamRequest>
          className={formClassName}
          form={form}
          layout="vertical"
          initialValues={{
            durationMinutes: 60,
            questionsPerAttempt: 10,
            price: MIN_EXAM_PRICE,
            passingScore: 5,
            courseId: attachedCourseId ?? undefined,
          }}
          onFinish={(values) =>
            create.mutate({
              ...values,
              courseId: attachedCourseId ?? values.courseId ?? null,
            })
          }
        >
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
          <div
            style={{
              display: "grid",
              gap: 12,
              gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))",
            }}
          >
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
          <div
            style={{
              display: "grid",
              gap: 12,
              gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))",
            }}
          >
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
                disabled={attachedCourseId != null}
                min={0}
                step={1000}
                placeholder={
                  attachedCourseId != null
                    ? t("placeholders.coursePrice")
                    : t("placeholders.price")
                }
              />
            </Form.Item>
            {attachedCourseId == null && (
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
            )}
            <Form.Item label={t("fields.passingScore")} name="passingScore">
              <AppInputNumber
                min={0}
                max={10}
                step={0.5}
                placeholder={t("placeholders.passing")}
              />
            </Form.Item>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              appearance="primary"
              htmlType="submit"
              loading={create.isPending}
            >
              {submitLabel ?? t("create.submit")} <ArrowRightMDIcon />
            </Button>
            {onCancel && (
              <Button appearance="outline" onClick={onCancel}>
                {cancelLabel ?? t("common.cancel")}
              </Button>
            )}
          </div>
        </Form>
        {!hideGuide && (
          <aside>
            <strong>{t("create.guideTitle")}</strong>
            <ol>
              <li>{t("create.guide1")}</li>
              <li>{t("create.guide2")}</li>
              <li>{t("create.guide3")}</li>
            </ol>
            <p>{t("create.guideHint")}</p>
          </aside>
        )}
      </div>
    </div>
  );
};
