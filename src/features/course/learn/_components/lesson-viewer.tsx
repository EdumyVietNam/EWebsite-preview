import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Empty } from "antd";
import type { LessonResponse } from "@/entities/viewmodels/lesson-response";
import { getDocumentPreviewInfo } from "@/entities/lib/course-media/document-preview";
import { getYoutubeEmbedUrl } from "@/entities/lib/course-media/youtube";
import { LessonType, VideoStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { FileDocumentIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/course-learn.module.scss";

interface LessonViewerProps {
  lesson: LessonResponse | null;
}

const LessonVideo = ({ lesson }: { lesson: LessonResponse }) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const youtubeEmbedUrl = getYoutubeEmbedUrl(lesson.videoUrl);
  const directVideoUrl = youtubeEmbedUrl ? null : lesson.videoUrl?.trim() || null;

  if (lesson.videoStatus === VideoStatus.Failed)
    return <Empty description={t("learn.videoFailed")} />;
  if (!youtubeEmbedUrl && (lesson.videoStatus === VideoStatus.Pending || lesson.videoStatus === VideoStatus.Processing))
    return <Empty description={t("learn.videoProcessing")} />;

  if (youtubeEmbedUrl) {
    return (
      <div className={styles.videoFrame}>
        <iframe
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          src={youtubeEmbedUrl}
          title={t("learn.videoTitle")}
        />
      </div>
    );
  }

  if (directVideoUrl) {
    return (
      <div className={styles.videoFrame}>
        <video controls preload="metadata" src={directVideoUrl}>
          <track kind="captions" />
        </video>
      </div>
    );
  }

  return <Empty description={t("learn.lessonEmpty")} />;
};

const LessonDocument = ({ lesson }: { lesson: LessonResponse }) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const resources = lesson.resources ?? [];

  if (resources.length === 0) {
    return <Empty description={t("learn.lessonEmpty")} />;
  }

  return (
    <div>
      <h3 className={styles.resourcesTitle}>{t("learn.resources")}</h3>
      {resources.map((resource) => {
        const preview = getDocumentPreviewInfo(resource);
        return (
          <section className={styles.documentResource} key={resource.id}>
            <h4>{resource.title}</h4>
            {preview?.extension === "pdf" && preview.embedUrl && (
              <iframe
                className={styles.pdfFrame}
                loading="lazy"
                src={preview.embedUrl}
                title={t("learn.pdfPreviewTitle", { title: resource.title })}
              />
            )}
            {preview && (
              <a className={styles.resourceLink} href={preview.sourceUrl} rel="noopener noreferrer" target="_blank">
                <FileDocumentIcon aria-hidden focusable={false} />
                {t("learn.openDocument")}
              </a>
            )}
          </section>
        );
      })}
    </div>
  );
};

const LessonArticle = ({ lesson }: { lesson: LessonResponse }) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const content = lesson.articleContent?.trim() || "";

  if (!content) {
    return <Empty description={t("learn.lessonEmpty")} />;
  }

  return (
    <div className={styles.markdown}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ children, ...props }) => (
            <a {...props} rel="noopener noreferrer" target="_blank">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export const LessonViewer = ({ lesson }: LessonViewerProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();

  if (lesson === null) {
    return (
      <div className={styles.lessonEmpty}>
        <Empty description={t("learn.selectLesson")} />
      </div>
    );
  }

  const typeLabel =
    lesson.type === LessonType.Video
      ? t("learn.typeVideo")
      : lesson.type === LessonType.Document
        ? t("learn.typeDocument")
        : t("learn.typeArticle");

  return (
    <article className={styles.lesson}>
      <header className={styles.lessonHead}>
        <span className={styles.lessonType}>{typeLabel}</span>
        <h2>{lesson.title}</h2>
        {lesson.description && (
          <p className={styles.lessonDescription}>{lesson.description}</p>
        )}
        {lesson.duration !== null && lesson.duration > 0 && (
          <small>
            {t("detail.durationValue", {
              value: formatNumber(lesson.duration, language),
            })}
          </small>
        )}
      </header>
      {lesson.type === LessonType.Video && <LessonVideo lesson={lesson} />}
      {lesson.type === LessonType.Document && <LessonDocument lesson={lesson} />}
      {lesson.type !== LessonType.Video &&
        lesson.type !== LessonType.Document && <LessonArticle lesson={lesson} />}
    </article>
  );
};
