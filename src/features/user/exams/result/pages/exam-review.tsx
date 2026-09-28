import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { Empty, Skeleton } from "antd";
import type { ExamPaperResponse } from "@/entities/viewmodels/exam-paper-response";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CloseMDIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { examPaperCacheKey } from "@/features/user/exams/take/hooks/use-exam-paper";
import { ReviewPalette } from "../_components/review-palette";
import { ReviewQuestionCard } from "../_components/review-question-card";
import { useExamResult } from "../hooks/use-exam-result";
import { useReviewNavigation } from "../hooks/use-review-navigation";
import styles from "./exam-review.module.scss";

interface ReviewLocationState {
  result?: ExamResultResponse;
  initialQuestion?: number;
}

const readPaperOptions = (
  examId: number,
): ReadonlyMap<number, ReadonlyMap<number, string>> => {
  try {
    const raw = sessionStorage.getItem(examPaperCacheKey(examId));
    if (!raw) return new Map();
    const parsed = JSON.parse(raw) as {
      paper?: ExamPaperResponse;
    };
    const questions = parsed.paper?.questions;
    if (!Array.isArray(questions)) return new Map();
    return new Map(
      questions.map((question) => [
        question.questionId,
        new Map(
          question.options.map((option) => [option.id, option.content]),
        ),
      ]),
    );
  } catch {
    return new Map();
  }
};

const ExamReviewPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examReview,
  });
  const { buildPath, language, navigate } = useLocaleRouter();
  const location = useLocation();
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
  const initialQuestion =
    (location.state as ReviewLocationState | null)?.initialQuestion ?? 0;
  const questions = useMemo(
    () =>
      [...(view?.questions ?? [])].sort((a, b) => a.order - b.order),
    [view],
  );
  const { current, goTo } = useReviewNavigation(
    questions.length,
    initialQuestion,
  );
  const optionContents = useMemo(
    () => (examId > 0 ? readPaperOptions(examId) : new Map()),
    [examId],
  );
  const currentQuestion = questions[current];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowRight") goTo(current + 1);
      else if (event.key === "ArrowLeft") goTo(current - 1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [current, goTo]);

  if (examId === 0 || attemptId === 0) {
    return (
      <div className={styles.statePage}>
        <div className={styles.state}>
          <Empty description={t("invalidId")} />
          <Button href={buildPath("/exams")}>{t("goToList")}</Button>
        </div>
      </div>
    );
  }

  if (isPending) {
    return (
      <div aria-busy="true" aria-label={t("loading")} className={styles.statePage}>
        <Skeleton active paragraph={{ rows: 6 }} title />
      </div>
    );
  }

  if (isError || view === null || !view.isFull || mismatched === true) {
    return (
      <div className={styles.statePage}>
        {isError || view === null ? (
          <ApiErrorState
            title={t("error")}
            error={error}
            isRetrying={isFetching}
            onRetry={() => refetch()}
          />
        ) : (
          <div className={styles.state}>
            <Empty description={t("backToResult")} />
          </div>
        )}
        <Button
          appearance="outline"
          onClick={() =>
            navigate(buildPath(`/exams/${examId}/attempts/${attemptId}`))
          }
        >
          {t("backToResult")}
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <Button
            appearance="outline"
            icon={<CloseMDIcon aria-hidden focusable={false} />}
            onClick={() =>
              navigate(buildPath(`/exams/${examId}/attempts/${attemptId}`))
            }
          >
            <span className={styles.exitLabel}>{t("exit")}</span>
          </Button>
          <span aria-hidden="true" className={styles.divider} />
          <div className={styles.titleGroup}>
            <strong className={styles.examName}>{t("title")}</strong>
            <small className={styles.examSub}>
              {t("subMeta", {
                title: view.title,
                total: formatNumber(questions.length, language),
              })}
            </small>
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.main}>
          {currentQuestion && (
            <ReviewQuestionCard
              question={currentQuestion}
              index={current}
              total={questions.length}
              optionContents={
                optionContents.get(currentQuestion.questionId) ?? new Map()
              }
              isFirst={current === 0}
              isLast={current === questions.length - 1}
              onPrevious={() => goTo(current - 1)}
              onNext={() => goTo(current + 1)}
            />
          )}
        </div>

        <ReviewPalette
          questions={questions}
          current={current}
          onSelect={goTo}
          onBackToResult={() =>
            navigate(
              buildPath(`/exams/${examId}/attempts/${attemptId}`),
              { state: { result: view.result } },
            )
          }
          onGoToList={() => navigate(buildPath("/exams"))}
        />
      </div>
    </div>
  );
};

export default ExamReviewPage;
