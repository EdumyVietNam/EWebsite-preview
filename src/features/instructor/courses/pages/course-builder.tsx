import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form, Progress, Spin, Tag } from "antd";
import { useParams } from "react-router-dom";
import { courseApi } from "@/entities/apis/course-module/course.api";
import {
  courseMutationOptions,
  courseQueryOptions,
} from "@/entities/queries/course-module/course.query";
import { jobQueryOptions } from "@/entities/queries/course-module/job.query";
import { sectionMutationOptions } from "@/entities/queries/course-module/section.query";
import { catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import { catSubjectCategoryQueryOptions } from "@/entities/queries/system-module/cat-subject-category.query";
import { catTagQueryOptions } from "@/entities/queries/system-module/cat-tag.query";
import { getApiError } from "@/shared/api/api-error";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppInputNumber } from "@/shared/components/input-number/app-input-number";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  AddPlusIcon,
  ChevronRightMDIcon,
  Image01Icon,
} from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseBackButton } from "../_components/course-back-button";
import {
  SectionFormFields,
  type SectionFormValues,
} from "../_components/course-form-fields";
import { CourseStatusTag } from "../_components/course-status-tag";
import { buildSubjectCategoryOptions } from "../lib/course-catalog-options";
import styles from "./course-builder.module.scss";

interface MetadataForm {
  title: string;
  description?: string;
  courseTypeId: number;
  subjectCategoryId: number;
  tagId: number;
  price: number;
  promotionPrice?: number | null;
}

const InstructorCourseBuilderPage = () => {
  const id = Number(useParams().id);
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [sectionOpen, setSectionOpen] = useState(false);
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [metadataOpen, setMetadataOpen] = useState(false);
  const [thumbnailJobId, setThumbnailJobId] = useState("");
  const [sectionForm] = Form.useForm<SectionFormValues>();
  const [metadataForm] = Form.useForm<MetadataForm>();
  const courseTypes = useQuery(catCourseTypeQueryOptions.getActive());
  const subjectCategories = useQuery(
    catSubjectCategoryQueryOptions.getActive(),
  );
  const tags = useQuery(catTagQueryOptions.getActive());
  const query = useQuery(courseQueryOptions.getInstructorById(id));
  const readiness = useQuery(
    courseQueryOptions.getReadiness(id, readinessOpen),
  );
  const thumbnailJob = useQuery(
    jobQueryOptions.trackingProgress(thumbnailJobId),
  );
  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: courseQueryKeys.instructorCourseDetail(id),
    });
  const addSection = useMutation(sectionMutationOptions.create(queryClient));
  const upload = useMutation(
    courseMutationOptions.uploadThumbnail(queryClient),
  );
  const submit = useMutation({
    mutationFn: () => courseApi.submitForReview(id),
    onSuccess: async () => {
      await refresh();
      setReadinessOpen(false);
      toast.success(t("builder.toasts.submitted"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const withdraw = useMutation({
    mutationFn: () => courseApi.withdrawReview(id),
    onSuccess: async () => {
      await refresh();
      toast.success(t("builder.toasts.withdrawn"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const moveDraft = useMutation({
    mutationFn: () => courseApi.moveToDraft(id),
    onSuccess: async () => {
      await refresh();
      toast.success(t("builder.toasts.movedToDraft"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const archive = useMutation({
    mutationFn: () => courseApi.archive(id),
    onSuccess: async () => {
      await refresh();
      toast.success(t("builder.toasts.archived"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const updateMetadata = useMutation(
    courseMutationOptions.update(queryClient),
  );

  const handleAddSection = (values: SectionFormValues) => {
    addSection.mutate(
      {
        courseId: id,
        title: values.title.trim(),
        description: values.description,
        order: values.order,
      },
      {
        onSuccess: async () => {
          await refresh();
          setSectionOpen(false);
          sectionForm.resetFields();
          toast.success(t("builder.toasts.sectionAdded"));
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  const handleThumbnailUpload = (file: File) => {
    upload.mutate(
      { id, file },
      {
        onSuccess: (response) => {
          if (!response.jobId?.trim()) {
            toast.error(t("builder.toasts.thumbnailMissingJob"));
            return;
          }
          setThumbnailJobId(response.jobId);
          toast.success(t("builder.toasts.thumbnailQueued"));
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  const handleUpdateMetadata = (values: MetadataForm) => {
    const isDraft = query.data?.businessStatus === BusinessStatus.Draft;
    updateMetadata.mutate(
      {
        id,
        title: isDraft ? values.title.trim() : "",
        description: isDraft ? values.description : undefined,
        courseTypeId: isDraft ? values.courseTypeId : undefined,
        subjectCategoryId: isDraft ? values.subjectCategoryId : undefined,
        tagId: isDraft ? values.tagId : undefined,
        price: values.price,
        promotionPrice: values.promotionPrice,
      },
      {
        onSuccess: async () => {
          await refresh();
          setMetadataOpen(false);
          toast.success(t("builder.toasts.metadataUpdated"));
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  useEffect(() => {
    if (!thumbnailJobId) return;

    if (thumbnailJob.isError) {
      const timeout = window.setTimeout(() => {
        setThumbnailJobId("");
        toast.error(getApiError(thumbnailJob.error).message);
      }, 0);
      return () => window.clearTimeout(timeout);
    }

    const progress = thumbnailJob.data;
    if (progress?.jobId !== thumbnailJobId) return;
    if (progress.status !== "Completed" && progress.status !== "Failed") return;

    const timeout = window.setTimeout(() => {
      setThumbnailJobId("");
      if (progress.status === "Failed") {
        toast.error(
          progress.error?.trim() || t("builder.toasts.thumbnailFailed"),
        );
        return;
      }
      void queryClient
        .invalidateQueries({
          queryKey: courseQueryKeys.instructorCourseDetail(id),
        })
        .then(() => toast.success(t("builder.toasts.thumbnailUpdated")));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [
    id,
    queryClient,
    thumbnailJob.data,
    thumbnailJob.error,
    thumbnailJob.isError,
    thumbnailJobId,
    t,
  ]);

  if (query.isLoading)
    return (
      <div className={styles.loading}>{t("builder.loading")}</div>
    );
  if (query.isError || !query.data)
    return (
      <Alert
        showIcon
        type="error"
        message={t("builder.loadError")}
        description={
          query.error
            ? getApiError(query.error).message
            : t("builder.notFound")
        }
      />
    );
  const course = query.data;
  const editable =
    course.status === GeneralStatus.Active &&
    course.businessStatus === BusinessStatus.Draft;
  const lessonCount = course.sections.reduce(
    (total, item) => total + (item.lessons?.length ?? 0),
    0,
  );
  const nextSectionOrder =
    Math.max(0, ...course.sections.map((item) => item.order)) + 1;
  const completed = [
    Boolean(
      course.description &&
      course.courseTypeId &&
      course.subjectCategoryId &&
      course.tagId,
    ),
    Boolean(course.thumbnailUrl),
    course.sections.length > 0,
    lessonCount > 0,
  ].filter(Boolean).length;
  const thumbnailProcessing = upload.isPending || thumbnailJobId.length > 0;

  return (
    <section className={styles.page}>
      <CourseBackButton
        onClick={() => navigate(buildPath("/instructor-panel/courses"))}
      >
        {t("common.backToCourses")}
      </CourseBackButton>
      <header className={styles.header}>
        <div>
          <div className={styles.tags}>
            <CourseStatusTag status={course.businessStatus} />
            {course.status !== GeneralStatus.Active && (
              <Tag color="error">{t("status.disabled")}</Tag>
            )}
          </div>
          <h1>{course.title}</h1>
          <p>
            {t("builder.meta", {
              id: course.id,
              sections: course.sections.length,
              lessons: lessonCount,
            })}
          </p>
        </div>
        <div className={styles.headerActions}>
          {course.status === GeneralStatus.Active &&
            (course.businessStatus === BusinessStatus.Draft ||
              course.businessStatus === BusinessStatus.Published) && (
              <Button
                appearance="outline"
                onClick={() => {
                  metadataForm.setFieldsValue({
                    title: course.title,
                    description: course.description ?? undefined,
                    courseTypeId: course.courseTypeId,
                    subjectCategoryId: course.subjectCategoryId ?? undefined,
                    tagId: course.tagId ?? undefined,
                    price: course.price,
                    promotionPrice: course.promotionPrice,
                  });
                  setMetadataOpen(true);
                }}
              >
                {course.businessStatus === BusinessStatus.Published
                  ? t("builder.actions.updatePrice")
                  : t("builder.actions.editInformation")}
              </Button>
            )}
          {course.businessStatus === BusinessStatus.Draft &&
            course.status === GeneralStatus.Active && (
              <Button
                appearance="primary"
                onClick={() => setReadinessOpen(true)}
              >
                {t("builder.actions.submitReview")}
              </Button>
            )}
          {course.businessStatus === BusinessStatus.PendingReview && (
            <Button
              appearance="outline"
              loading={withdraw.isPending}
              onClick={() => withdraw.mutate()}
            >
              {t("builder.actions.withdrawReview")}
            </Button>
          )}
          {course.businessStatus === BusinessStatus.Published && (
            <>
              <Button
                appearance="outline"
                loading={archive.isPending}
                onClick={() => archive.mutate()}
              >
                {t("builder.actions.archive")}
              </Button>
              <Button
                appearance="outline"
                loading={moveDraft.isPending}
                onClick={() => moveDraft.mutate()}
              >
                {t("builder.actions.moveToDraft")}
              </Button>
            </>
          )}
        </div>
      </header>
      {!editable && (
        <Alert
          showIcon
          type="info"
          message={
            course.status !== GeneralStatus.Active
              ? t("builder.readOnly.disabled")
              : course.businessStatus === BusinessStatus.PendingReview
                ? t("builder.readOnly.reviewing")
                : t("builder.readOnly.default")
          }
          description={t("builder.readOnly.description")}
        />
      )}
      {course.reviewNote && (
        <Alert
          showIcon
          type="warning"
          message={t("builder.reviewFeedback")}
          description={course.reviewNote}
        />
      )}
      <div className={styles.overview}>
        <div
          aria-label={editable ? t("builder.thumbnail.choose") : undefined}
          className={`${styles.thumbnail} ${editable ? styles.thumbnailEditable : ""} ${thumbnailProcessing ? styles.thumbnailBusy : ""}`}
          onClick={() =>
            editable && !thumbnailProcessing && fileRef.current?.click()
          }
          onKeyDown={(event) => {
            if (
              editable &&
              !thumbnailProcessing &&
              (event.key === "Enter" || event.key === " ")
            ) {
              event.preventDefault();
              fileRef.current?.click();
            }
          }}
          role={editable ? "button" : undefined}
          tabIndex={editable && !thumbnailProcessing ? 0 : undefined}
        >
          {course.thumbnailUrl ? (
            <img
              alt={t("builder.thumbnail.alt", { title: course.title })}
              src={course.thumbnailUrl}
            />
          ) : (
            <>
              <Image01Icon />
              <strong>{t("builder.thumbnail.add")}</strong>
              <span>{t("builder.thumbnail.hint")}</span>
            </>
          )}
          {thumbnailProcessing && (
            <div className={styles.thumbnailStatus}>
              <Spin size="small" />
              <strong>{t("builder.thumbnail.processing")}</strong>
              <span>{t("builder.thumbnail.processingHint")}</span>
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          hidden
          accept="image/png,image/jpeg,image/webp"
          disabled={!editable || thumbnailProcessing}
          type="file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) handleThumbnailUpload(file);
            event.target.value = "";
          }}
        />
        <div className={styles.progressCard}>
          <span>{t("builder.completion.label")}</span>
          <strong>{t("builder.completion.summary", { completed })}</strong>
          <Progress percent={completed * 25} showInfo={false} />
          <ul>
            <li>{t("builder.completion.metadata")}</li>
            <li>{t("builder.completion.thumbnail")}</li>
            <li>{t("builder.completion.section")}</li>
            <li>{t("builder.completion.lesson")}</li>
          </ul>
        </div>
      </div>
      <div className={styles.curriculumHeader}>
        <div>
          <span>{t("builder.curriculum.eyebrow")}</span>
          <h2>{t("builder.curriculum.title")}</h2>
        </div>
        {editable && (
          <Button
            appearance="primary"
            className={styles.addButton}
            icon={<AddPlusIcon />}
            onClick={() => {
              sectionForm.setFieldsValue({ order: nextSectionOrder });
              setSectionOpen(true);
            }}
          >
            {t("builder.curriculum.addSection")}
          </Button>
        )}
      </div>
      <div className={styles.sections}>
        {course.sections.length === 0 ? (
          <div className={styles.empty}>
            <strong>{t("builder.curriculum.emptyTitle")}</strong>
            <p>{t("builder.curriculum.emptyDescription")}</p>
            {editable && (
              <Button
                appearance="outline"
                onClick={() => {
                  sectionForm.setFieldsValue({ order: nextSectionOrder });
                  setSectionOpen(true);
                }}
              >
                {t("builder.curriculum.createSection")}
              </Button>
            )}
          </div>
        ) : (
          [...course.sections]
            .sort((a, b) => a.order - b.order)
            .map((section) => (
              <button
                className={styles.section}
                key={section.id}
                type="button"
                onClick={() =>
                  navigate(
                    buildPath(
                      `/instructor-panel/courses/${id}/sections/${section.id}`,
                    ),
                  )
                }
              >
                <span className={styles.order}>
                  {String(section.order).padStart(2, "0")}
                </span>
                <div>
                  <strong>{section.title}</strong>
                  <small>
                    {t("builder.curriculum.sectionMeta", {
                      count: section.lessons?.length ?? 0,
                      description:
                        section.description || t("common.noDescription"),
                    })}
                  </small>
                </div>
                <ChevronRightMDIcon />
              </button>
            ))
        )}
      </div>
      <Dialog
        open={metadataOpen}
        width={720}
        title={
          course.businessStatus === BusinessStatus.Published
            ? t("builder.metadataDialog.priceTitle")
            : t("builder.metadataDialog.editTitle")
        }
        okText={t("builder.metadataDialog.save")}
        confirmLoading={updateMetadata.isPending}
        onCancel={() => setMetadataOpen(false)}
        onOk={() => metadataForm.submit()}
      >
        <Form<MetadataForm>
          form={metadataForm}
          layout="vertical"
          onFinish={handleUpdateMetadata}
        >
          {course.businessStatus === BusinessStatus.Draft && (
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
                  loading={courseTypes.isLoading}
                  placeholder={t(
                    "builder.metadataDialog.courseTypePlaceholder",
                  )}
                  options={(courseTypes.data ?? []).map((item) => ({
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
                    loading={subjectCategories.isLoading}
                    placeholder={t(
                      "builder.metadataDialog.subjectPlaceholder",
                    )}
                    options={buildSubjectCategoryOptions(
                      subjectCategories.data ?? [],
                    )}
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
                    loading={tags.isLoading}
                    placeholder={t("builder.metadataDialog.tagPlaceholder")}
                    options={(tags.data ?? []).map((item) => ({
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
              rules={[{ required: true }, { type: "number", min: 1000 }]}
            >
              <AppInputNumber
                min={1000}
                step={1000}
                placeholder={t("builder.metadataDialog.pricePlaceholder")}
              />
            </Form.Item>
            <Form.Item
              label={t("builder.metadataDialog.promotionPrice")}
              name="promotionPrice"
            >
              <AppInputNumber
                min={0}
                step={1000}
                placeholder={t(
                  "builder.metadataDialog.promotionPlaceholder",
                )}
              />
            </Form.Item>
          </div>
        </Form>
      </Dialog>
      <Dialog
        open={sectionOpen}
        width={560}
        title={t("builder.sectionDialog.title")}
        okText={t("builder.sectionDialog.confirm")}
        confirmLoading={addSection.isPending}
        onCancel={() => setSectionOpen(false)}
        onOk={() => sectionForm.submit()}
      >
        <Form<SectionFormValues>
          form={sectionForm}
          layout="vertical"
          onFinish={handleAddSection}
        >
          <SectionFormFields />
        </Form>
      </Dialog>
      <Dialog
        open={readinessOpen}
        title={t("builder.readinessDialog.title")}
        okText={t("builder.readinessDialog.confirm")}
        okButtonProps={{ disabled: !readiness.data?.isReady }}
        confirmLoading={submit.isPending}
        onCancel={() => setReadinessOpen(false)}
        onOk={() => submit.mutate()}
      >
        {readiness.isLoading ? (
          t("builder.readinessDialog.checking")
        ) : readiness.data?.isReady ? (
          <Alert
            showIcon
            type="success"
            message={t("builder.readinessDialog.ready")}
            description={t("builder.readinessDialog.readyDescription")}
          />
        ) : (
          <Alert
            showIcon
            type="warning"
            message={t("builder.readinessDialog.incomplete")}
            description={
              <ul>
                {(readiness.data?.violations ?? []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            }
          />
        )}
      </Dialog>
    </section>
  );
};

export default InstructorCourseBuilderPage;
