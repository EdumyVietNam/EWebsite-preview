import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form, InputNumber, Progress, Radio, Tag, Upload } from "antd";
import type { UploadProps } from "antd";
import { useParams } from "react-router-dom";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { lessonApi } from "@/entities/apis/course-module/lesson.api";
import { jobQueryOptions } from "@/entities/queries/course-module/job.query";
import type { CourseDocumentUploadResponse } from "@/entities/viewmodels/course-document-upload-response";
import type { CourseVideoUploadResponse } from "@/entities/viewmodels/course-video-upload-response";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus, GeneralStatus, LessonType } from "@/shared/constants";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import {
  ArrowLeftMDIcon,
  CloudUploadIcon,
  ExternalLinkIcon,
  FileAddIcon,
  FileDocumentIcon,
  SaveIcon,
} from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./course-lesson.module.scss";

interface LessonForm {
  title: string;
  type: LessonType;
  duration?: number | null;
  order: number;
}

type ContentUploadResponse =
  | CourseVideoUploadResponse
  | CourseDocumentUploadResponse;

const getYoutubeEmbedUrl = (value: string | null | undefined) => {
  const rawUrl = value?.trim();
  if (!rawUrl) return null;

  try {
    const url = new URL(
      /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`,
    );
    const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
    let videoId = "";

    if (hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (
      hostname === "youtube.com" ||
      hostname === "m.youtube.com" ||
      hostname === "music.youtube.com" ||
      hostname === "youtube-nocookie.com"
    ) {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v") ?? "";
      } else {
        const match = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/);
        videoId = match?.[1] ?? "";
      }
    }

    return /^[A-Za-z0-9_-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
};

const InstructorCourseLessonPage = () => {
  const params = useParams();
  const courseId = Number(params.id);
  const sectionId = Number(params.sectionId);
  const lessonId = Number(params.lessonId);
  const { buildPath, navigate } = useLocaleRouter();
  const client = useQueryClient();
  const [form] = Form.useForm<LessonForm>();
  const [article, setArticle] = useState("");
  const [youtube, setYoutube] = useState("");
  const [videoSource, setVideoSource] = useState<"upload" | "youtube">(
    "upload",
  );
  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadFileName, setUploadFileName] = useState("");
  const [contentJobId, setContentJobId] = useState("");

  const courseQuery = useQuery({
    queryKey: ["instructor-course", courseId],
    queryFn: ({ signal }) => courseApi.getInstructorById(courseId, { signal }),
    enabled: courseId > 0,
  });
  const lessonQuery = useQuery({
    queryKey: ["instructor-lesson", lessonId],
    queryFn: async ({ signal }) => {
      const data = await lessonApi.getById(lessonId, { signal });
      form.setFieldsValue({
        title: data.title,
        type: data.type,
        duration: data.duration,
        order: data.order,
      });
      setArticle(data.articleContent ?? "");
      setYoutube(data.videoUrl ?? "");
      setVideoSource(getYoutubeEmbedUrl(data.videoUrl) ? "youtube" : "upload");
      return data;
    },
    enabled: lessonId > 0,
  });
  const contentJob = useQuery(jobQueryOptions.trackingProgress(contentJobId));
  const refresh = useCallback(async () => {
    await client.invalidateQueries({
      queryKey: ["instructor-lesson", lessonId],
    });
    await client.invalidateQueries({
      queryKey: ["instructor-course", courseId],
    });
  }, [client, courseId, lessonId]);

  const update = useMutation({
    mutationFn: (values: LessonForm) =>
      lessonApi.update(lessonId, {
        title: values.title.trim(),
        type: values.type,
        duration: values.duration,
        order: values.order,
      }),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã lưu thông tin bài học.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const saveArticle = useMutation({
    mutationFn: () => lessonApi.saveArticle(lessonId, article),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã lưu nội dung bài viết.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const saveYoutube = useMutation({
    mutationFn: () => lessonApi.saveYoutube(lessonId, youtube.trim()),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã lưu liên kết YouTube.");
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
      toast.success("Tệp đã được tải lên và đang chờ xử lý.");
    },
    onError: (error) => {
      setUploadFileName("");
      setUploadPercent(0);
      toast.error(getApiError(error).message);
    },
  });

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
          progress.error?.trim() || "Không thể xử lý tệp đã tải lên.",
        );
        return;
      }
      void refresh().then(() => toast.success("Nội dung bài học đã sẵn sàng."));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [
    contentJob.data,
    contentJob.error,
    contentJob.isError,
    contentJobId,
    refresh,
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
    return <div className={styles.state}>Đang tải bài học...</div>;
  }
  if (courseQuery.isError || lessonQuery.isError || !lessonQuery.data) {
    return (
      <Alert
        showIcon
        type="error"
        message="Không thể tải bài học"
        description={
          getApiError(courseQuery.error ?? lessonQuery.error).message
        }
      />
    );
  }

  const lesson = lessonQuery.data;
  const youtubeEmbedUrl = getYoutubeEmbedUrl(youtube);
  const savedYoutubeEmbedUrl = getYoutubeEmbedUrl(lesson.videoUrl);
  const directVideoUrl = savedYoutubeEmbedUrl ? null : lesson.videoUrl;
  const processingLabel = uploadContent.isPending
    ? `Đang tải lên ${uploadPercent}%`
    : contentJob.data?.status === "Processing"
      ? "Đang xử lý nội dung"
      : "Đang chờ xử lý";

  const uploadStatus = contentProcessing && (
    <div className={styles.uploadStatus} role="status">
      <div>
        <strong>{processingLabel}</strong>
        <span>{uploadFileName}</span>
      </div>
      <Progress
        percent={uploadContent.isPending ? uploadPercent : 100}
        showInfo={false}
        status="active"
      />
    </div>
  );

  return (
    <section className={styles.page}>
      <button
        className={styles.back}
        type="button"
        onClick={() =>
          navigate(
            buildPath(
              `/instructor-panel/courses/${courseId}/sections/${sectionId}`,
            ),
          )
        }
      >
        <ArrowLeftMDIcon /> Quay lại chương
      </button>

      <header className={styles.header}>
        <div>
          <span>Bài học {lesson.order}</span>
          <h1>{lesson.title}</h1>
          <p>Thiết lập thông tin và nội dung học tập cho bài học.</p>
        </div>
        <Tag color={editable ? "blue" : "default"}>
          {editable ? "Có thể chỉnh sửa" : "Chỉ đọc"}
        </Tag>
      </header>

      {!editable && (
        <Alert
          showIcon
          type="info"
          message="Nội dung đang được khóa"
          description="Hãy chuyển khóa học đã xuất bản về bản nháp trước khi chỉnh sửa."
        />
      )}

      <div className={styles.columns}>
        <Form<LessonForm>
          className={styles.card}
          disabled={!editable}
          form={form}
          layout="vertical"
          onFinish={(values) => update.mutate(values)}
        >
          <div className={styles.cardHeading}>
            <span>01</span>
            <div>
              <h2>Thông tin bài học</h2>
              <p>Tên, loại nội dung, thứ tự và thời lượng dự kiến.</p>
            </div>
          </div>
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
              options={[
                { value: LessonType.Video, label: "Video" },
                { value: LessonType.Document, label: "Tài liệu" },
                { value: LessonType.Article, label: "Bài viết" },
              ]}
            />
          </Form.Item>
          <div className={styles.formRow}>
            <Form.Item
              label="Thứ tự hiển thị"
              name="order"
              rules={[
                { required: true, message: "Vui lòng nhập thứ tự bài học" },
                {
                  type: "integer",
                  min: 1,
                  max: 9999,
                  message: "Thứ tự phải từ 1 đến 9999",
                },
              ]}
            >
              <InputNumber
                min={1}
                max={9999}
                precision={0}
                placeholder="Ví dụ: 1"
              />
            </Form.Item>
            <Form.Item
              label="Thời lượng (phút)"
              name="duration"
              rules={[
                {
                  type: "integer",
                  min: 1,
                  max: 600,
                  message: "Thời lượng phải từ 1 đến 600 phút",
                },
              ]}
            >
              <InputNumber
                min={1}
                max={600}
                precision={0}
                placeholder="Ví dụ: 15"
              />
            </Form.Item>
          </div>
          {editable && (
            <Button
              block
              appearance="outline"
              htmlType="submit"
              icon={<SaveIcon />}
              loading={update.isPending}
            >
              Lưu thông tin
            </Button>
          )}
        </Form>

        <div className={`${styles.card} ${styles.contentCard}`}>
          <div className={styles.cardHeading}>
            <span>02</span>
            <div>
              <h2>Nội dung bài học</h2>
              <p>Nội dung chính học viên sẽ truy cập.</p>
            </div>
          </div>

          {lesson.type === LessonType.Article && (
            <div className={styles.articleEditor}>
              <AppInput.TextArea
                disabled={!editable}
                autoSize={{ minRows: 14 }}
                placeholder="Viết nội dung bài học bằng Markdown..."
                value={article}
                onChange={(event) => setArticle(event.target.value)}
              />
              {editable && (
                <Button
                  appearance="primary"
                  icon={<SaveIcon />}
                  loading={saveArticle.isPending}
                  onClick={() => saveArticle.mutate()}
                >
                  Lưu bài viết
                </Button>
              )}
            </div>
          )}

          {lesson.type === LessonType.Video && (
            <div className={styles.videoEditor}>
              <Radio.Group
                block
                className={styles.sourceTabs}
                disabled={!editable || contentProcessing}
                optionType="button"
                value={videoSource}
                onChange={(event) => setVideoSource(event.target.value)}
              >
                <Radio.Button value="upload">Tải video lên</Radio.Button>
                <Radio.Button value="youtube">Liên kết YouTube</Radio.Button>
              </Radio.Group>

              {videoSource === "youtube" ? (
                <div className={styles.youtubePanel}>
                  <div className={styles.youtubeInput}>
                    <AppInput
                      disabled={!editable}
                      placeholder="https://www.youtube.com/watch?v=..."
                      status={youtube && !youtubeEmbedUrl ? "error" : undefined}
                      value={youtube}
                      onChange={(event) => setYoutube(event.target.value)}
                    />
                    {editable && (
                      <Button
                        appearance="primary"
                        disabled={!youtubeEmbedUrl}
                        loading={saveYoutube.isPending}
                        onClick={() => saveYoutube.mutate()}
                      >
                        Lưu liên kết
                      </Button>
                    )}
                  </div>
                  {youtube && !youtubeEmbedUrl && (
                    <span className={styles.fieldError}>
                      Liên kết YouTube không hợp lệ hoặc thiếu video ID.
                    </span>
                  )}
                  {youtubeEmbedUrl && (
                    <div className={styles.videoPreview}>
                      <iframe
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        src={youtubeEmbedUrl}
                        title={`Xem trước ${lesson.title}`}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Upload.Dragger
                    accept="video/mp4,video/webm,video/quicktime,.avi,.mkv,.m4v"
                    beforeUpload={beforeUpload}
                    className={styles.uploadZone}
                    disabled={!editable || contentProcessing}
                    maxCount={1}
                    showUploadList={false}
                  >
                    <span className={styles.uploadIcon}>
                      <CloudUploadIcon />
                    </span>
                    <div className={styles.uploadCopy}>
                      <strong>Kéo thả video vào đây</strong>
                      <span>hoặc nhấn để chọn tệp từ thiết bị</span>
                    </div>
                    <span className={styles.uploadAction}>Chọn video</span>
                    <small>MP4, WebM, MOV, AVI hoặc MKV · Tối đa 500 MB</small>
                  </Upload.Dragger>
                  {uploadStatus}
                  {directVideoUrl && !contentProcessing && (
                    <div className={styles.videoPreview}>
                      <video controls preload="metadata" src={directVideoUrl}>
                        Trình duyệt của bạn không hỗ trợ phát video.
                      </video>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {lesson.type === LessonType.Document && (
            <div className={styles.documentEditor}>
              <Upload.Dragger
                accept=".pdf,.doc,.docx,.xls,.xlsx,.pptx"
                beforeUpload={beforeUpload}
                className={styles.uploadZone}
                disabled={!editable || contentProcessing}
                maxCount={1}
                showUploadList={false}
              >
                <span className={styles.uploadIcon}>
                  <FileAddIcon />
                </span>
                <div className={styles.uploadCopy}>
                  <strong>Kéo thả tài liệu vào đây</strong>
                  <span>hoặc nhấn để chọn tệp từ thiết bị</span>
                </div>
                <span className={styles.uploadAction}>Chọn tài liệu</span>
                <small>PDF, Word, Excel hoặc PowerPoint · Tối đa 50 MB</small>
              </Upload.Dragger>
              {uploadStatus}
              {lesson.resources.length > 0 && (
                <div className={styles.resources}>
                  <span>Tài liệu hiện tại</span>
                  {lesson.resources.map((resource) => (
                    <a
                      href={resource.url}
                      key={resource.id}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <FileDocumentIcon />
                      <strong>{resource.title}</strong>
                      <ExternalLinkIcon />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default InstructorCourseLessonPage;
