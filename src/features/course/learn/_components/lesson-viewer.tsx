import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Empty } from "antd";
import type { LessonResponse } from "@/entities/viewmodels/lesson-response";
import { LessonType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { FileDocumentIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/course-learn.module.scss";

interface LessonViewerProps {
  lesson: LessonResponse | null;
}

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



const LessonVideo = ({ lesson }: { lesson: LessonResponse }) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const youtubeEmbedUrl = getYoutubeEmbedUrl(lesson.videoUrl);
  const directVideoUrl = youtubeEmbedUrl ? null : lesson.videoUrl?.trim() || null;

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
      <ul className={styles.resourceList}>
        {resources.map((resource) => (
          <li key={resource.id}>
            <a href={resource.url} rel="noopener noreferrer" target="_blank">
              <FileDocumentIcon aria-hidden focusable={false} />
              <span>{resource.title}</span>
            </a>
          </li>
        ))}
      </ul>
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
