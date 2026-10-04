import { Empty, Skeleton } from "antd";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { useAuthStore } from "@/shared/stores/auth";
import { ResultHero } from "../_components/result-hero";
import { ResultPalette } from "../_components/result-palette";
import {
  useExamResult,
  type ResultLocationState,
} from "../hooks/use-exam-result";
import styles from "./exam-result.module.scss";

const ExamResultPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examResult,
  });
  const { buildPath, navigate, searchParams } = useLocaleRouter();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);
  const location = useLocation();
  const courseIdParam = Number(searchParams.get("courseId"));
  const courseId =
    Number.isInteger(courseIdParam) && courseIdParam > 0 ? courseIdParam : null;
  const incomingPaperOptions =
    (location.state as ResultLocationState | null)?.paperOptions ?? null;
  const {
    examId,
    attemptId,
    view,
    mismatched,
    isPending,
    isError,
    error,
    isFetching,
    refetch,
  } = useExamResult();

  if (examId === 0 || attemptId === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.state}>
          <Empty description={t("invalidId")} />
          <Button href={buildPath("/exams")}>{t("backToList")}</Button>
        </div>
      </div>
    );
  }

  if (isPending) {
    return (
      <div aria-busy="true" aria-label={t("loading")} className={styles.page}>
        <Skeleton active paragraph={{ rows: 8 }} title />
      </div>
    );
  }

  if (isError || view === null) {
    return (
      <div className={styles.page}>
        <ApiErrorState
          title={t("error")}
          error={error}
          isRetrying={isFetching}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (mismatched === true) {
    return (
      <div className={styles.page}>
        <div className={styles.state}>
          <Empty description={t("mismatch")} />
          <Button href={buildPath(`/exams/${examId}/history`)}>
            {t("backToHistory")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <ResultHero
        view={view}
        courseId={courseId}
        onRetake={() => {
          void queryClient.removeQueries({
            queryKey: courseQueryKeys.examPaper(examId, currentUserId),
          });
          navigate(
            buildPath(
              `/exams/${examId}/take${courseId != null ? `?courseId=${courseId}` : ""}`,
            ),
          );
        }}
        onViewDetail={
          view.isFull && view.result !== null
            ? () =>
                navigate(
                  buildPath(`/exams/${examId}/attempts/${attemptId}/review`),
                  {
                    state: {
                      result: view.result,
                      paperOptions: incomingPaperOptions ?? undefined,
                    },
                  },
                )
            : null
        }
        onBackToList={() =>
          navigate(
            buildPath(courseId != null ? `/courses/${courseId}` : "/exams"),
          )
        }
        onBackToCourse={
          courseId != null
            ? () => navigate(buildPath(`/courses/${courseId}`))
            : null
        }
      />

      {view.isFull && (
        <ResultPalette
          view={view}
          onSelect={(index) =>
            navigate(
              buildPath(`/exams/${examId}/attempts/${attemptId}/review`),
              {
                state: {
                  result: view.result,
                  initialQuestion: index,
                  paperOptions: incomingPaperOptions ?? undefined,
                },
              },
            )
          }
        />
      )}
    </div>
  );
};

export default ExamResultPage;
