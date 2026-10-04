import { useQuery } from "@tanstack/react-query";
import { Alert, Skeleton } from "antd";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import type { CourseProgressResponse } from "@/entities/viewmodels/course-progress-response";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { FileDocumentIcon } from "@/shared/icons";
import styles from "../pages/course-detail.module.scss";

interface CourseExamsProps {
  courseId: number;
  isOwned: boolean;
  progress: CourseProgressResponse | null;
}

export const CourseExams = ({ courseId, isOwned, progress }: CourseExamsProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath, navigate } = useLocaleRouter();
  const examsQuery = useQuery({
    ...examQueryOptions.byCourse(courseId),
    enabled: isOwned && courseId > 0,
    retry: false,
  });

  if (!isOwned) return null;

  const completed = (progress?.progress ?? 0) >= 100;
  const exam = examsQuery.data ?? null;
  const isNotFound =
    examsQuery.isError && getApiError(examsQuery.error).kind === "not-found";

  return (
    <section aria-label={t("detail.examsTitle")} className={styles.sections}>
      <h2>{t("detail.examsTitle")}</h2>
      {examsQuery.isLoading ? (
        <Skeleton active paragraph={{ rows: 2 }} />
      ) : examsQuery.isError && !isNotFound ? (
        <p className={styles.sectionDescription}>
          {t("detail.examsLoadError")}
        </p>
      ) : exam == null ? (
        <p className={styles.sectionDescription}>
          {t("detail.examsEmpty")}
        </p>
      ) : (
        <>
          {!completed && (
            <Alert
              showIcon
              type="info"
              style={{ marginBottom: 12 }}
              message={t("detail.examsLockedTitle")}
              description={t("detail.examsLockedDescription")}
            />
          )}
          <ul>
            <li key={exam.id}>
              <FileDocumentIcon aria-hidden focusable={false} />
              <span className={styles.lessonText}>{exam.title}</span>
              <Button
                appearance="outline"
                disabled={!completed}
                onClick={() =>
                  navigate(
                    `${buildPath(`/exams/${exam.id}/take`)}?courseId=${courseId}`,
                  )
                }
              >
                {completed
                  ? t("detail.takeExam")
                  : t("detail.examLocked")}
              </Button>
            </li>
          </ul>
        </>
      )}
    </section>
  );
};
