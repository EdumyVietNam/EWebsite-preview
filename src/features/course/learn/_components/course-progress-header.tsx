import { Skeleton } from "antd";
import type { CourseProgressResponse } from "@/entities/viewmodels/course-progress-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/course-learn.module.scss";

interface CourseProgressHeaderProps {
  progress: CourseProgressResponse | null;
  isPending: boolean;
}

export const CourseProgressHeader = ({
  progress,
  isPending,
}: CourseProgressHeaderProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();

  if (isPending) {
    return (
      <div aria-busy="true" aria-label={t("learn.loading")} className={styles.progressCard}>
        <Skeleton active paragraph={{ rows: 1 }} title={false} />
      </div>
    );
  }

  if (progress === null) return null;

  const value = Math.min(100, Math.max(0, progress.progress));

  return (
    <div className={styles.progressCard}>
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
