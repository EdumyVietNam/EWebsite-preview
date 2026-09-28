import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Empty, Skeleton } from "antd";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CloseMDIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { ReviewPalette } from "../_components/review-palette";
import { ReviewQuestionCard } from "../_components/review-question-card";
import {
  useExamResult,
  type ResultLocationState,
} from "../hooks/use-exam-result";
import { useReviewNavigation } from "../hooks/use-review-navigation";
import styles from "./exam-review.module.scss";

interface ReviewOption {
  id: number;
  content: string | null;
}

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
    (location.state as ResultLocationState | null)?.initialQuestion ?? 0;
  const statePaperOptions =
    (location.state as ResultLocationState | null)?.paperOptions ?? null;
  const questions = useMemo(
    () =>
      [...(view?.questions ?? [])].sort((a, b) => a.order - b.order),
    [view],
  );
  const { current, goTo } = useReviewNavigation(
    questions.length,
    initialQuestion,
  );
  // The result VM carries only option ids until the backend ships
  // per-question options. The public exam data (same question bank) is the
  // fallback text source when arriving via history or deep-link.
  const needsExamOptions = questions.length > 0;
  const examQuery = useQuery({
    ...examQueryOptions.pagination({
      pageNumber: 1,
      pageSize: 50,
      keyword: null,
    }),
    enabled: examId > 0 && needsExamOptions,
  });
  const examOptionLists = useMemo(() => {
    const map = new Map<number, ReviewOption[]>();
    const examQuestions =
      (examQuery.data?.records ?? []).find((exam) => exam.id === examId)
        ?.questions ?? [];
    for (const question of examQuestions) {
      map.set(
        question.questionId,
        (question.options ?? []).map((option) => ({
          id: option.id,
          content: option.content,
        })),
      );
    }
    return map;
  }, [examQuery.data, examId]);
  const stateOptionLists = useMemo(() => {
    const map = new Map<number, ReviewOption[]>();
    for (const entry of statePaperOptions ?? []) {
      map.set(
        entry.questionId,
        entry.options.map((option) => ({
          id: option.id,
          content: option.content,
        })),
      );
    }
    return map;
  }, [statePaperOptions]);
  const currentQuestion = questions[current];
  const currentOptions: ReviewOption[] = (() => {
    if (!currentQuestion) return [];
    // The result VM itself is the authoritative text source once the backend
    // ships per-question options; the just-submitted paper forwarded through
    // navigation state comes next, then the exam bank. Ids alone render last.
    if (
      Array.isArray(currentQuestion.options) &&
      currentQuestion.options.length > 0
    ) {
      return currentQuestion.options.map((option) => ({
        id: option.id,
        content: option.content,
      }));
    }
    const full =
      stateOptionLists.get(currentQuestion.questionId) ??
      examOptionLists.get(currentQuestion.questionId) ??
      null;
    if (full && full.length > 0) return full;
    return [...new Set([
      ...currentQuestion.correctOptionIds,
      ...currentQuestion.selectedOptionIds,
    ])]
      .sort((a, b) => a - b)
      .map((id) => ({ id, content: null }));
  })();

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
              options={currentOptions}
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
