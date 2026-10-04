import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Form, Skeleton, Tag } from "antd";
import type { UpdateExamRequest } from "@/entities/dtos/update-exam-request";
import { examApi } from "@/entities/apis/course-module/exam.api";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { catExamCategoryQueryOptions } from "@/entities/queries/system-module/cat-exam-category.query";
import { getApiError } from "@/shared/api/api-error";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { AppSelect } from "@/shared/components/select/app-select";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { toast } from "@/shared/ui/toast/toast-store";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { ExamQuestionBank } from "@/features/instructor/exams/pages/builder/components/exam-question-bank";
import { useCourseJobTracker } from "@/features/instructor/exams/pages/builder/hooks/use-course-job-tracker";
import {
  MIN_EXAM_PRICE,
  validateExamPromotion,
} from "@/features/instructor/exams/hooks/exam-pricing";
import styles from "../course-builder.module.scss";

const downloadBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
};

interface CourseExamMediaProps {
  courseId: number;
  examId: number;
  editable: boolean;
}

export const CourseExamMedia = ({
  courseId,
  examId,
  editable,
}: CourseExamMediaProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams,
  });
  const { t: tCourse } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const client = useQueryClient();
  const [form] = Form.useForm<UpdateExamRequest>();
  const [thumbnailJobId, setThumbnailJobId] = useState("");
  const [importJobId, setImportJobId] = useState("");
  const [importKind, setImportKind] = useState<"word" | "excel" | null>(null);
  const detail = useQuery(examQueryOptions.instructorDetail(examId));
  const categories = useQuery(catExamCategoryQueryOptions.getActive());
  const exam = detail.data ?? null;
  const effectiveEditable =
    editable &&
    exam?.status === GeneralStatus.Active &&
    exam?.businessStatus === BusinessStatus.Draft;

  useEffect(() => {
    if (!exam) return;
    form.setFieldsValue({
      title: exam.title,
      description: exam.description,
      examCategoryId: exam.examCategoryId,
      durationMinutes: exam.durationMinutes,
      questionsPerAttempt: exam.questionsPerAttempt,
      price: exam.price,
      promotionPrice: exam.promotionPrice,
      passingScore: exam.passingScore,
    });
  }, [exam, form]);

  const refreshAll = async () => {
    await Promise.all([
      client.invalidateQueries({
        queryKey: courseQueryKeys.instructorExamDetail(examId),
      }),
      client.invalidateQueries({
        queryKey: courseQueryKeys.examByCourse(courseId),
      }),
      client.invalidateQueries({ queryKey: courseQueryKeys.questionLists() }),
      client.invalidateQueries({
        queryKey: courseQueryKeys.examReadiness(examId),
      }),
    ]);
  };

  const update = useMutation({
    mutationFn: (payload: UpdateExamRequest) =>
      examApi.update(examId, payload),
    onSuccess: async () => {
      await refreshAll();
      toast.success(t("builder.saved"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const upload = useMutation({
    mutationFn: (file: File) => examApi.uploadThumbnail(examId, file),
    onSuccess: (response) => {
      const jobId = response.jobId?.trim();
      if (!jobId) {
        toast.error(t("builder.thumbnailMissingJob"));
        return;
      }
      setThumbnailJobId(jobId);
      toast.success(t("builder.uploadAccepted"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const importWord = useMutation({
    mutationFn: (file: File) =>
      examApi.importQuestionsFromWord({ examId, file }),
    onSuccess: (response) => {
      const jobId = response.jobId?.trim();
      if (!jobId) {
        toast.error(t("builder.importMissingJob"));
        return;
      }
      setImportKind("word");
      setImportJobId(jobId);
      toast.success(t("builder.importAccepted"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const importExcel = useMutation({
    mutationFn: (file: File) => examApi.importQuestionsToExam(examId, file),
    onSuccess: (response) => {
      const jobId = response.data?.jobId?.trim();
      if (!jobId) {
        toast.error(t("builder.importMissingJob"));
        return;
      }
      setImportKind("excel");
      setImportJobId(jobId);
      toast.success(t("builder.importAccepted"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });

  const thumbnailJob = useCourseJobTracker({
    jobId: thumbnailJobId,
    onCompleted: async () => {
      await refreshAll();
      setThumbnailJobId("");
      toast.success(t("builder.thumbnailUpdated"));
    },
    onFailed: (message) => {
      setThumbnailJobId("");
      toast.error(message?.trim() || t("builder.thumbnailFailed"));
    },
    onTrackingError: (error) => {
      setThumbnailJobId("");
      toast.error(getApiError(error).message || t("builder.trackingFailed"));
    },
  });
  const importJob = useCourseJobTracker({
    jobId: importJobId,
    onCompleted: async () => {
      await refreshAll();
      setImportJobId("");
      setImportKind(null);
      toast.success(t("builder.importCompleted"));
    },
    onFailed: (message) => {
      setImportJobId("");
      setImportKind(null);
      toast.error(message?.trim() || t("builder.importFailed"));
    },
    onTrackingError: (error) => {
      setImportJobId("");
      setImportKind(null);
      toast.error(getApiError(error).message || t("builder.trackingFailed"));
    },
  });

  const thumbnailBusy = upload.isPending || thumbnailJob.isTracking;
  const importBusy =
    importWord.isPending || importExcel.isPending || importJob.isTracking;

  if (detail.isLoading) return <Skeleton active paragraph={{ rows: 4 }} />;
  if (detail.isError || !exam) return null;

  return (
    <div className={styles.examEditor}>
      <div className={styles.examEditorMain}>
        <Form<UpdateExamRequest>
          className={styles.examEditorCard}
          form={form}
          layout="vertical"
          disabled={!effectiveEditable}
          onFinish={(values) => update.mutate(values)}
        >
          <div className={styles.examEditorSectionTitle}>
            <span>01</span>
            <div>
              <h3>{t("builder.information")}</h3>
              <p>{t("builder.informationHint")}</p>
            </div>
          </div>
          <Form.Item
            label={t("fields.title")}
            name="title"
            rules={[{ required: true }]}
          >
            <AppInput placeholder={t("placeholders.title")} />
          </Form.Item>
          <Form.Item
            label={t("fields.description")}
            name="description"
            rules={[{ required: true }]}
          >
            <AppInput.TextArea
              autoSize={{ minRows: 4, maxRows: 8 }}
              placeholder={t("placeholders.description")}
            />
          </Form.Item>
          <div className={styles.examEditorGrid}>
            <Form.Item label={t("fields.category")} name="examCategoryId">
              <AppSelect
                placeholder={t("placeholders.category")}
                options={(categories.data ?? []).map((item) => ({
                  label: item.name,
                  value: item.id,
                }))}
              />
            </Form.Item>
            <Form.Item label={t("fields.duration")} name="durationMinutes">
              <AppInputNumber min={1} placeholder={t("placeholders.duration")} />
            </Form.Item>
            <Form.Item
              label={t("fields.questionsPerAttempt")}
              name="questionsPerAttempt"
            >
              <AppInputNumber
                min={1}
                precision={0}
                placeholder={t("placeholders.questionsPerAttempt")}
              />
            </Form.Item>
          </div>
          <div className={styles.examEditorGrid}>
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
                disabled
                min={0}
                placeholder={t("placeholders.coursePrice")}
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
                disabled
                min={0}
                placeholder={t("placeholders.promotion")}
              />
            </Form.Item>
            <Form.Item label={t("fields.passingScore")} name="passingScore">
              <AppInputNumber
                min={0}
                max={10}
                placeholder={t("placeholders.passing")}
              />
            </Form.Item>
          </div>
          {effectiveEditable && (
            <div className={styles.examEditorActions}>
              <Button
                appearance="primary"
                htmlType="submit"
                loading={update.isPending}
              >
                {t("common.save")}
              </Button>
            </div>
          )}
        </Form>
        <ExamQuestionBank
          key={examId}
          editable={effectiveEditable}
          examId={examId}
        />
      </div>
      <aside className={styles.examEditorSide}>
        <h3>{t("builder.publishTitle")}</h3>
        <p>{tCourse("builder.exams.mediaHint")}</p>
        <div className={styles.examThumbnail}>
          {exam.thumbnailUrl ? (
            <img alt="" src={exam.thumbnailUrl} />
          ) : (
            <span>{t("builder.noThumbnail")}</span>
          )}
        </div>
        {effectiveEditable && (
          <label className={styles.examFileButton}>
            {thumbnailBusy
              ? t("builder.uploading")
              : t("builder.uploadThumbnail")}
            <input
              accept="image/*"
              disabled={thumbnailBusy}
              type="file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) upload.mutate(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
        )}
        {thumbnailJob.isTracking && (
          <div className={styles.examJobStatus}>
            <Tag color="processing">
              {thumbnailJob.progress?.status === "Processing"
                ? t("builder.jobProcessing")
                : t("builder.jobPending")}
            </Tag>
            <span>{t("builder.thumbnailJob")}</span>
          </div>
        )}
        {effectiveEditable && (
          <>
            <Button
              block
              appearance="outline"
              onClick={() =>
                examApi
                  .downloadDocxTemplate()
                  .then((blob) =>
                    downloadBlob(blob, "exam-question-template.docx"),
                  )
              }
            >
              {t("builder.downloadWordTemplate")}
            </Button>
            <label className={styles.examFileButton}>
              {importBusy ? t("builder.importing") : t("builder.importWord")}
              <input
                accept=".docx"
                disabled={importBusy}
                type="file"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) importWord.mutate(file);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            <Button
              block
              appearance="outline"
              onClick={() =>
                examApi
                  .downloadTemplate()
                  .then((blob) =>
                    downloadBlob(blob, "exam-question-template.xlsx"),
                  )
              }
            >
              {t("builder.downloadExcelTemplate")}
            </Button>
            <label className={styles.examFileButton}>
              {importBusy ? t("builder.importing") : t("builder.importExcel")}
              <input
                accept=".xlsx"
                disabled={importBusy}
                type="file"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) importExcel.mutate(file);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </>
        )}
        {importJob.isTracking && (
          <div className={styles.examJobStatus}>
            <Tag color="processing">
              {importJob.progress?.status === "Processing"
                ? t("builder.jobProcessing")
                : t("builder.jobPending")}
            </Tag>
            <span>
              {importKind === "word"
                ? t("builder.wordImportJob")
                : t("builder.excelImportJob")}
            </span>
          </div>
        )}
        <dl className={styles.examStats}>
          <div>
            <dt>{t("builder.totalQuestions")}</dt>
            <dd>{exam.totalQuestions}</dd>
          </div>
          <div>
            <dt>{t("builder.questionsPerAttempt")}</dt>
            <dd>{exam.questionsPerAttempt}</dd>
          </div>
          <div>
            <dt>{t("builder.maxScore")}</dt>
            <dd>{exam.maxScore}</dd>
          </div>
          <div>
            <dt>{t("fields.duration")}</dt>
            <dd>{exam.durationMinutes}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
};
