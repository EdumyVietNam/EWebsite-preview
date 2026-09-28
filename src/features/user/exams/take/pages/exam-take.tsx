import { useEffect, useRef, useState, type FC } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Empty, Skeleton } from "antd";
import type { ExamPaperResponse } from "@/entities/viewmodels/exam-paper-response";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import { examMutationOptions } from "@/entities/queries/course-module/exam.query";
import { getApiError } from "@/shared/api/api-error";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { TimerIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import { ExamPalette } from "../_components/exam-palette";
import { ExamTopbar } from "../_components/exam-topbar";
import { QuestionCard } from "../_components/question-card";
import { SubmitConfirmDialog } from "../_components/submit-confirm-dialog";
import { useExamAnswers } from "../hooks/use-exam-answers";
import { useExamTimer } from "../hooks/use-exam-timer";
import { clearCachedPaper, useExamPaper } from "../hooks/use-exam-paper";
import styles from "./exam-take.module.scss";

interface ExamTakeRunnerProps {
  examId: number;
  attemptId: number;
  paper: ExamPaperResponse;
  readiness: { isReady: boolean; violations: string[] } | null;
}

const ExamTakeRunner: FC<ExamTakeRunnerProps> = ({
  examId,
  attemptId,
  paper,
  readiness,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { buildPath, language, navigate } = useLocaleRouter();
  const queryClient = useQueryClient();
  const {
    answers,
    marked,
    current,
    total,
    answeredCount,
    selectAnswer,
    toggleMark,
    goTo,
  } = useExamAnswers(paper.questions);
  const timer = useExamTimer(paper.startAt, paper.durationMinutes);
  const submitMutation = useMutation(examMutationOptions.submit(queryClient));
  const [confirming, setConfirming] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const submittedRef = useRef(false);
  const submitting = submitMutation.isPending;
  const currentQuestion = paper.questions[current];
  const averagePoint =
    total === 0
      ? t("averagePoint", { value: formatNumber(0, language) })
      : t("averagePoint", {
          value: formatNumber(paper.maxScore / total, language, {
            maximumFractionDigits: 1,
          }),
        });

  const doSubmit = () => {
    if (submittedRef.current || submitting) return;
    submittedRef.current = true;
    submitMutation.mutate(
      {
        attemptId,
        payload: {
          answers: paper.questions.map((question) => ({
            questionId: question.questionId,
            selectedOptionId: answers[question.questionId] ?? null,
          })),
        },
      },
      {
        onSuccess: (result: ExamResultResponse) => {
          clearCachedPaper(examId);
          navigate(buildPath(`/exams/${examId}/attempts/${attemptId}`), {
            state: { result },
          });
        },
        onError: (error) => {
          submittedRef.current = false;
          setConfirming(false);
          toast.error(getApiError(error).message || t("submitError"));
        },
      },
    );
  };

  useEffect(() => {
    if (timer.isExpired && !submittedRef.current) {
      toast.success(t("autoSubmitted"));
      doSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.isExpired]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (submittedRef.current) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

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
      if (!currentQuestion) return;
      if (event.key === "ArrowRight") {
        goTo(current + 1);
      } else if (event.key === "ArrowLeft") {
        goTo(current - 1);
      } else if (event.key === "f" || event.key === "F") {
        toggleMark(currentQuestion.questionId);
      } else {
        const optionIndex = ["a", "b", "c", "d"].indexOf(
          event.key.toLowerCase(),
        );
        const option = currentQuestion.options[optionIndex];
        if (optionIndex >= 0 && option) {
          selectAnswer(currentQuestion.questionId, option.id);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [current, currentQuestion, goTo, selectAnswer, toggleMark]);

  return (
    <div className={styles.page}>
      {readiness !== null && !readiness.isReady && (
        <p role="alert" className={styles.readinessAlert}>
          <strong>{t("notReady")}:</strong> {readiness.violations.join(" ")}
        </p>
      )}
      <ExamTopbar
        title={paper.title}
        totalQuestions={paper.totalQuestions}
        durationMinutes={paper.durationMinutes}
        maxScore={paper.maxScore}
        timeLabel={timer.isExpired ? t("timeUp") : timer.formatted}
        isWarning={timer.isWarning || timer.isExpired}
        answeredCount={answeredCount}
        onExit={() => setConfirmingExit(true)}
      />

      <div className={styles.body}>
        <div className={styles.main}>
          {currentQuestion && (
            <QuestionCard
              question={currentQuestion}
              order={current}
              total={total}
              averagePoint={averagePoint}
              selectedOptionId={
                answers[currentQuestion.questionId] ?? null
              }
              isMarked={marked.includes(currentQuestion.questionId)}
              isFirst={current === 0}
              isLast={current === total - 1}
              onSelect={(optionId) =>
                selectAnswer(currentQuestion.questionId, optionId)
              }
              onToggleMark={() => toggleMark(currentQuestion.questionId)}
              onPrevious={() => goTo(current - 1)}
              onNext={() => goTo(current + 1)}
            />
          )}
        </div>

        <ExamPalette
          questions={paper.questions}
          answers={answers}
          marked={marked}
          current={current}
          answeredCount={answeredCount}
          submitting={submitting}
          onSelect={goTo}
          onSubmit={() => setConfirming(true)}
        />
      </div>

      <SubmitConfirmDialog
        open={confirming}
        answeredCount={answeredCount}
        total={total}
        submitting={submitting}
        onConfirm={doSubmit}
        onCancel={() => setConfirming(false)}
      />

      <Dialog
        open={confirmingExit}
        title={t("exitTitle")}
        okText={t("exitConfirm")}
        cancelText={t("exitCancel")}
        onOk={() => navigate(buildPath(`/exams/${examId}`))}
        onCancel={() => setConfirmingExit(false)}
      >
        <p>{t("exitDescription")}</p>
      </Dialog>
    </div>
  );
};

const ExamTakePage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { buildPath, navigate } = useLocaleRouter();
  const { id } = useParams();
  const parsedId = Number(id);
  const examId =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : 0;
  const { attemptId, paper, isPending, isError, error, retry, readiness } =
    useExamPaper(examId);

  if (examId === 0) {
    return (
      <div className={styles.statePage}>
        <div className={styles.state}>
          <Empty description={t("invalidId")} />
          <Button href={buildPath("/exams")}>{t("backToDetail")}</Button>
        </div>
      </div>
    );
  }

  if (isPending || paper === null || attemptId === null) {
    if (isError) {
      return (
        <div className={styles.statePage}>
          <ApiErrorState
            title={t("error")}
            error={error}
            onRetry={retry}
          />
          <Button
            appearance="outline"
            onClick={() => navigate(buildPath(`/exams/${examId}`))}
          >
            {t("backToDetail")}
          </Button>
        </div>
      );
    }
    return (
      <div
        aria-busy="true"
        aria-label={t("loading")}
        className={styles.statePage}
      >
        <p className={styles.loadingHint}>
          <TimerIcon aria-hidden focusable={false} />
          {t("creatingPaper")}
        </p>
        <Skeleton active paragraph={{ rows: 6 }} title />
      </div>
    );
  }

  return (
    <ExamTakeRunner
      key={attemptId}
      examId={examId}
      attemptId={attemptId}
      paper={paper}
      readiness={readiness}
    />
  );
};

export default ExamTakePage;
