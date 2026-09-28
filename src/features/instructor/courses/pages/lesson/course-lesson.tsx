import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form, Tag } from "antd";
import type { UploadProps } from "antd";
import { useParams } from "react-router-dom";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { lessonApi } from "@/entities/apis/course-module/lesson.api";
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { jobQueryOptions } from "@/entities/queries/course-module/job.query";
import {
  lessonMutationOptions,
  lessonQueryOptions,
} from "@/entities/queries/course-module/lesson.query";
import type { CourseDocumentUploadResponse } from "@/entities/viewmodels/course-document-upload-response";
import type { CourseVideoUploadResponse } from "@/entities/viewmodels/course-video-upload-response";
import { getApiError } from "@/shared/api/api-error";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { BusinessStatus, GeneralStatus, LessonType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseBackButton } from "../../_components/course-back-button";
import type { LessonFormValues } from "../../_components/course-form-fields";
import { ArticleContentEditor } from "./components/article-content-editor";
import { DocumentContentEditor } from "./components/document-content-editor";
import { LessonInformationCard } from "./components/lesson-information-card";
import { UploadProgress } from "./components/upload-progress";
import {
  VideoContentEditor,
  type VideoSource,
} from "./components/video-content-editor";
import { getYoutubeEmbedUrl } from "@/entities/lib/course-media/youtube";
import styles from "./course-lesson.module.scss";

type ContentUploadResponse =
  | CourseVideoUploadResponse
  | CourseDocumentUploadResponse;

const InstructorCourseLessonPage = () => {
  const params = useParams();
  const courseId = Number(params.id);
  const sectionId = Number(params.sectionId);
  const lessonId = Number(params.lessonId);
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const client = useQueryClient();
  const [form] = Form.useForm<LessonFormValues>();
  const [articleDraft, setArticleDraft] = useState<string | null>(null);
  const [youtubeDraft, setYoutubeDraft] = useState<string | null>(null);
  const [videoSourceOverride, setVideoSourceOverride] =
    useState<VideoSource | null>(null);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadFileName, setUploadFileName] = useState("");
  const [contentJobId, setContentJobId] = useState("");

  const courseQuery = useQuery(
    courseQueryOptions.getInstructorById(courseId),
  );
  const lessonQuery = useQuery(lessonQueryOptions.getById(lessonId));
  const contentJob = useQuery(jobQueryOptions.trackingProgress(contentJobId));
  const refresh = useCallback(async () => {
    await client.invalidateQueries({
      queryKey: courseQueryKeys.lessonDetail(lessonId),
    });
    await client.invalidateQueries({
      queryKey: courseQueryKeys.instructorCourseDetail(courseId),
    });
  }, [client, courseId, lessonId]);

  const update = useMutation(lessonMutationOptions.update(client));
  const saveArticle = useMutation({
    mutationFn: () =>
      lessonApi.saveArticle(
        lessonId,
        articleDraft ?? lessonQuery.data?.articleContent ?? "",
      ),
    onSuccess: async () => {
      await refresh();
      setArticleDraft(null);
      toast.success(t("lesson.toasts.articleSaved"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const saveYoutube = useMutation({
    mutationFn: () =>
      lessonApi.saveYoutube(
        lessonId,
        (youtubeDraft ?? lessonQuery.data?.videoUrl ?? "").trim(),
      ),
    onSuccess: async () => {
      await refresh();
      setYoutubeDraft(null);
      toast.success(t("lesson.toasts.youtubeSaved"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const uploadContent = useMutation<ContentUploadResponse, unknown, File>({
    mutationFn: (file) =>
      lessonQuery.data?.type === LessonType.Document
        ? courseApi.uploadDocument(
            { lessonId, file },
            {
              onUploadProgress: (event) =>
                setUploadPercent(
                  Math.round((event.loaded * 100) / (event.total || file.size)),
                ),
            },
          )
        : courseApi.uploadVideo(
            { lessonId, file, encoderPreset: "balanced" },
            {
              onUploadProgress: (event) =>
                setUploadPercent(
                  Math.round((event.loaded * 100) / (event.total || file.size)),
                ),
            },
          ),
    onMutate: (file) => {
      setUploadFileName(file.name);
      setUploadPercent(0);
    },
    onSuccess: (response) => {
      setUploadPercent(100);
      setContentJobId(response.data.jobId);
      toast.success(t("lesson.toasts.uploadQueued"));
    },
    onError: (error) => {
      setUploadFileName("");
      setUploadPercent(0);
      toast.error(getApiError(error).message);
    },
  });

  const handleUpdate = (values: LessonFormValues) => {
    update.mutate(
      {
        id: lessonId,
        payload: {
          title: values.title.trim(),
          type: values.type,
          duration: values.duration,
          order: values.order,
        },
      },
      {
        onSuccess: async () => {
          await refresh();
          toast.success(t("lesson.toasts.informationSaved"));
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  useEffect(() => {
    if (!contentJobId) return;

    if (contentJob.isError) {
      const timeout = window.setTimeout(() => {
        setContentJobId("");
        setUploadFileName("");
        setUploadPercent(0);
        toast.error(getApiError(contentJob.error).message);
      }, 0);
      return () => window.clearTimeout(timeout);
    }

    const progress = contentJob.data;
    if (progress?.jobId !== contentJobId) return;
    if (progress.status !== "Completed" && progress.status !== "Failed") return;

    const timeout = window.setTimeout(() => {
      setContentJobId("");
      setUploadFileName("");
      setUploadPercent(0);
      if (progress.status === "Failed") {
        toast.error(
          progress.error?.trim() || t("lesson.toasts.processingFailed"),
        );
        return;
      }
      void refresh().then(() =>
        toast.success(t("lesson.toasts.contentReady")),
      );
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [
    contentJob.data,
    contentJob.error,
    contentJob.isError,
    contentJobId,
    refresh,
    t,
  ]);

  const editable =
    courseQuery.data?.status === GeneralStatus.Active &&
    courseQuery.data.businessStatus === BusinessStatus.Draft;
  const contentProcessing = uploadContent.isPending || contentJobId.length > 0;
  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    uploadContent.mutate(file);
    return false;
  };

  if (courseQuery.isLoading || lessonQuery.isLoading) {
    return <div className={styles.state}>{t("lesson.loading")}</div>;
  }
  if (courseQuery.isError || lessonQuery.isError || !lessonQuery.data) {
    return (
      <ApiErrorState
        title={t("lesson.loadError")}
        error={courseQuery.error ?? lessonQuery.error}
        isRetrying={courseQuery.isFetching || lessonQuery.isFetching}
        onRetry={() => {
          if (courseQuery.isError) void courseQuery.refetch();
          if (lessonQuery.isError || !lessonQuery.data) void lessonQuery.refetch();
        }}
      />
    );
  }

  const lesson = lessonQuery.data;
  const courseLesson = courseQuery.data?.sections
    .find((section) => section.id === sectionId)
    ?.lessons.find((item) => item.id === lessonId);
  const resources =
    lesson.resources.length > 0
      ? lesson.resources
      : (courseLesson?.resources ?? []);
  const article = articleDraft ?? lesson.articleContent ?? "";
  const youtube = youtubeDraft ?? lesson.videoUrl ?? "";
  const videoSource =
    videoSourceOverride ??
    (getYoutubeEmbedUrl(lesson.videoUrl) ? "youtube" : "upload");
  const youtubeEmbedUrl = getYoutubeEmbedUrl(youtube);
  const savedYoutubeEmbedUrl = getYoutubeEmbedUrl(lesson.videoUrl);
  const directVideoUrl = savedYoutubeEmbedUrl ? null : lesson.videoUrl;
  const processingLabel = uploadContent.isPending
    ? t("lesson.processing.uploading", { percent: uploadPercent })
    : contentJob.data?.status === "Processing"
      ? t("lesson.processing.processing")
      : t("lesson.processing.waiting");

  const uploadStatus = contentProcessing ? (
    <UploadProgress
      fileName={uploadFileName}
      percent={uploadContent.isPending ? uploadPercent : 100}
      processingLabel={processingLabel}
    />
  ) : null;

  return (
    <section className={styles.page}>
      <CourseBackButton
        onClick={() =>
          navigate(
            buildPath(
              `/instructor-panel/courses/${courseId}/sections/${sectionId}`,
            ),
          )
        }
      >
        {t("lesson.backToSection")}
      </CourseBackButton>

      <header className={styles.header}>
        <div>
          <span>{t("lesson.eyebrow", { order: lesson.order })}</span>
          <h1>{lesson.title}</h1>
          <p>{t("lesson.description")}</p>
        </div>
        <Tag color={editable ? "blue" : "default"}>
          {editable ? t("status.editable") : t("status.readOnly")}
        </Tag>
      </header>

      {!editable && (
        <Alert
          showIcon
          type="info"
          message={t("lesson.lockedTitle")}
          description={t("lesson.lockedDescription")}
        />
      )}

      <div className={styles.columns}>
        <LessonInformationCard
          editable={editable}
          form={form}
          initialValues={{
            title: lesson.title,
            type: lesson.type,
            duration: lesson.duration,
            order: lesson.order,
          }}
          saving={update.isPending}
          onSubmit={handleUpdate}
        />

        <div className={`${styles.card} ${styles.contentCard}`}>
          <div className={styles.cardHeading}>
            <span>02</span>
            <div>
              <h2>{t("lesson.content.title")}</h2>
              <p>{t("lesson.content.description")}</p>
            </div>
          </div>

          <div className={styles.contentBody}>
            {lesson.type === LessonType.Article && (
              <ArticleContentEditor
                editable={editable}
                saving={saveArticle.isPending}
                value={article}
                onChange={setArticleDraft}
                onSave={() => saveArticle.mutate()}
              />
            )}

            {lesson.type === LessonType.Video && (
              <VideoContentEditor
                beforeUpload={beforeUpload}
                contentProcessing={contentProcessing}
                directVideoUrl={directVideoUrl}
                editable={editable}
                lessonTitle={lesson.title}
                savingYoutube={saveYoutube.isPending}
                source={videoSource}
                uploadProgress={uploadStatus}
                youtubeEmbedUrl={youtubeEmbedUrl}
                youtubeValue={youtube}
                onSaveYoutube={() => saveYoutube.mutate()}
                onSourceChange={setVideoSourceOverride}
                onYoutubeChange={setYoutubeDraft}
              />
            )}

            {lesson.type === LessonType.Document && (
              <DocumentContentEditor
                beforeUpload={beforeUpload}
                contentProcessing={contentProcessing}
                editable={editable}
                resources={resources}
                uploadProgress={uploadStatus}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstructorCourseLessonPage;
