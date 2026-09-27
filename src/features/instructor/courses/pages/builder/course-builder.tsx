import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form } from "antd";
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
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseBackButton } from "../../_components/course-back-button";
import type { SectionFormValues } from "../../_components/course-form-fields";
import { CourseBuilderHeader } from "./components/course-builder-header";
import { CourseCurriculum } from "./components/course-curriculum";
import { CourseMetadataDialog } from "./components/course-metadata-dialog";
import { CourseOverview } from "./components/course-overview";
import { CreateSectionDialog } from "./components/create-section-dialog";
import { ReadinessDialog } from "./components/readiness-dialog";
import type { CourseMetadataFormValues } from "./types";
import styles from "./course-builder.module.scss";

const InstructorCourseBuilderPage = () => {
  const id = Number(useParams().id);
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const queryClient = useQueryClient();
  const [sectionOpen, setSectionOpen] = useState(false);
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [metadataOpen, setMetadataOpen] = useState(false);
  const [thumbnailJobId, setThumbnailJobId] = useState("");
  const [sectionForm] = Form.useForm<SectionFormValues>();
  const [metadataForm] = Form.useForm<CourseMetadataFormValues>();
  const courseTypes = useQuery(catCourseTypeQueryOptions.getActive());
  const subjectCategories = useQuery(
    catSubjectCategoryQueryOptions.getActive(),
  );
  const tags = useQuery(catTagQueryOptions.getActive());
  const query = useQuery(courseQueryOptions.getInstructorById(id));
  const readiness = useQuery(courseQueryOptions.getReadiness(id, false));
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
  const updateMetadata = useMutation(courseMutationOptions.update(queryClient));

  const handleOpenReadiness = () => {
    // Readiness depends on the latest curriculum, so every user action must
    // perform a fresh request instead of rendering the previous cached result.
    void readiness.refetch();
    setReadinessOpen(true);
  };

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

  const handleUpdateMetadata = (values: CourseMetadataFormValues) => {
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
    return <div className={styles.loading}>{t("builder.loading")}</div>;
  if (query.isError || !query.data)
    return (
      <ApiErrorState title={t("builder.loadError")} description={query.error ? undefined : t("builder.notFound")} error={query.error} isRetrying={query.isFetching} onRetry={() => void query.refetch()} />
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
      <CourseBuilderHeader
        archivePending={archive.isPending}
        course={course}
        lessonCount={lessonCount}
        moveDraftPending={moveDraft.isPending}
        withdrawPending={withdraw.isPending}
        onArchive={() => archive.mutate()}
        onEditMetadata={() => {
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
        onMoveDraft={() => moveDraft.mutate()}
        onSubmitReview={handleOpenReadiness}
        onWithdrawReview={() => withdraw.mutate()}
      />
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
      <CourseOverview
        completed={completed}
        course={course}
        editable={editable}
        thumbnailProcessing={thumbnailProcessing}
        onThumbnailUpload={handleThumbnailUpload}
      />
      <CourseCurriculum
        editable={editable}
        sections={course.sections}
        onAddSection={() => {
          sectionForm.setFieldsValue({ order: nextSectionOrder });
          setSectionOpen(true);
        }}
        onOpenSection={(sectionId) =>
          navigate(
            buildPath(
              `/instructor-panel/courses/${id}/sections/${sectionId}`,
            ),
          )
        }
      />
      <CourseMetadataDialog
        course={course}
        courseTypes={courseTypes.data ?? []}
        courseTypesLoading={courseTypes.isLoading}
        form={metadataForm}
        open={metadataOpen}
        saving={updateMetadata.isPending}
        subjectCategories={subjectCategories.data ?? []}
        subjectCategoriesLoading={subjectCategories.isLoading}
        tags={tags.data ?? []}
        tagsLoading={tags.isLoading}
        onClose={() => setMetadataOpen(false)}
        onSubmit={handleUpdateMetadata}
      />
      <CreateSectionDialog
        form={sectionForm}
        open={sectionOpen}
        saving={addSection.isPending}
        onClose={() => setSectionOpen(false)}
        onSubmit={handleAddSection}
      />
      <ReadinessDialog
        checking={readiness.isFetching}
        data={readiness.isFetching || readiness.isError ? undefined : readiness.data}
        open={readinessOpen}
        submitting={submit.isPending}
        onClose={() => setReadinessOpen(false)}
        onSubmit={() => submit.mutate()}
      />
    </section>
  );
};

export default InstructorCourseBuilderPage;
