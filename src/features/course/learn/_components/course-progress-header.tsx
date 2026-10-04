import { useQuery } from "@tanstack/react-query";
import { Alert, Skeleton } from "antd";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import type { CourseProgressResponse } from "@/entities/viewmodels/course-progress-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/course-learn.module.scss";

interface CourseProgressHeaderProps {
  courseId: number;
  progress: CourseProgressResponse | null;
  isPending: boolean;
}

export const CourseProgressHeader = ({
  courseId,
  progress,
  isPending,
}: CourseProgressHeaderProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath, language, navigate } = useLocaleRouter();
  const examsQuery = useQuery({
    ...examQueryOptions.byCourse(courseId),
    enabled: courseId > 0 && progress != null,
    retry: false,
  });

  if (isPending) {
    return (
      <div aria-busy="true" aria-label={t("learn.loading")} className={styles.progressCard}>
        <Skeleton active paragraph={{ rows: 1 }} title={false} />
      </div>
    );
  }

  if (progress === null) return null;

  const value = Math.min(100, Math.max(0, progress.progress));
  const completed = value >= 100;
  const exam = examsQuery.data ?? null;

  return (
    <div className={styles.progressCard}>
      {exam != null && (
        <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
          <strong>{t("learn.courseExamsTitle")}</strong>
          {!completed && (
            <Alert
              showIcon
              type="info"
              message={t("detail.examsLockedTitle")}
              description={t("detail.examsLockedDescription")}
            />
          )}
          <Button
            appearance="primary"
            disabled={!completed}
            onClick={() =>
              navigate(
                `${buildPath(`/exams/${exam.id}/take`)}?courseId=${courseId}`,
              )
            }
          >
            {completed
              ? t("learn.takeExam", { title: exam.title })
              : t("detail.examLocked")}
          </Button>
        </div>
      )}
      <div className={styles.progressMeta}>
        <strong>
          {t("learn.progress", { value: formatNumber(Math.round(value), language) })}
        </strong>
        <span>
          {t("learn.sectionsProgress", {
            completed: formatNumber(progress.completedSections, language),
            total: formatNumber(progress.totalSections, language),
          })}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {t("learn.lessonsProgress", {
            completed: formatNumber(progress.completedLessons, language),
            total: formatNumber(progress.totalLessons, language),
          })}
        </span>
        {progress.completedAt !== null && (
          <span>
            {t("learn.completedOn", {
              date: formatDate(progress.completedAt, language, {
                dateStyle: "medium",
              }),
            })}
          </span>
        )}
      </div>
      <div
        aria-label={t("learn.progress", { value: formatNumber(Math.round(value), language) })}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(value)}
        className={styles.progressTrack}
        role="progressbar"
      >
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  );
};
