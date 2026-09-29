import { useEffect, useRef, useState, type FC } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Empty, Skeleton } from "antd";
import type { ExamPaperResponse } from "@/entities/viewmodels/exam-paper-response";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import { examMutationOptions, examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { examAttemptMutationOptions } from "@/entities/queries/course-module/exam-attempt.query";
import { useAuthStore } from "@/shared/stores/auth";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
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
import { useStaleAttemptCleanup } from "../hooks/use-stale-attempt-cleanup";
import { abandonAttemptBeacon } from "../hooks/abandon-attempt";
import { useExamPaper } from "../hooks/use-exam-paper";
import styles from "./exam-take.module.scss";

interface ExamTakeRunnerProps {
  examId: number;
  attemptId: number;
  paper: ExamPaperResponse;
  onSubmitted: () => void;
}

const ExamTakeRunner: FC<ExamTakeRunnerProps> = ({
  examId,
  attemptId,
  paper,
  onSubmitted,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { buildPath, language, navigate } = useLocaleRouter();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);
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
  useStaleAttemptCleanup({
    examId,
    currentAttemptId: attemptId,
    durationMinutes: paper.durationMinutes,
  });
  const submitMutation = useMutation(examMutationOptions.submit(queryClient));
  const deleteMutation = useMutation(
    examAttemptMutationOptions.delete(queryClient),
  );
  const [confirming, setConfirming] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const submittedRef = useRef(false);
  const abandonedRef = useRef(false);
  const submitting = submitMutation.isPending;
  const currentQuestion = paper.questions[current];
  const averagePoint =
    total === 0
      ? t("averagePoint", { value: formatNumber(0, language) })
      : t("averagePoint", {
          value: formatNumber(paper.maxScore / total, language, {
            maximumFractionDigits: 2,
          }),
        });

  const confirmExit = () => {
    if (abandonedRef.current) {
      navigate(buildPath(`/exams/${examId}`));
      return;
    }
    abandonedRef.current = true;
    setConfirmingExit(false);
    // Drop the paper cache too: without this, going Back re-renders the
    // deleted attempt from cache and submitting it 404s.
    void queryClient.removeQueries({
      queryKey: courseQueryKeys.examPaper(examId, currentUserId),
    });
    deleteMutation.mutate(attemptId, {
      onSettled: () => navigate(buildPath(`/exams/${examId}`)),
    });
  };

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
          onSubmitted();
          navigate(buildPath(`/exams/${examId}/attempts/${attemptId}`), {
            state: {
              result,
              paperOptions: paper.questions.map((question) => ({
                questionId: question.questionId,
                options: question.options.map((option) => ({
                  id: option.id,
                  content: option.content,
                })),
              })),
            },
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
    // Fires after the leave is committed (no cancel option), unlike
    // beforeunload — so the attempt is only deleted on a real exit.
    const handlePageHide = () => {
      if (submittedRef.current || abandonedRef.current) return;
      abandonedRef.current = true;
      abandonAttemptBeacon(attemptId);
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handlePageHide);
    // bfcache restores the page (and its answers) without remounting after
    // Back — but the attempt may already be deleted, so reload for a fresh one.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [attemptId]);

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
        confirmLoading={deleteMutation.isPending}
        onOk={confirmExit}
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
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);
  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes("Admin");

  const examDetailQuery = useQuery(
    examQueryOptions.getById(examId, currentUserId),
  );
  const exam = examDetailQuery.data ?? null;
  const isEnrolled = Boolean(
    exam?.enrolledAt != null ||
    (currentUserId && exam?.creatorId === currentUserId) ||
    isAdmin
  );

  const { attemptId, paper, isPending, isError, error, refetch, clearPaperCache } =
    useExamPaper(examId, currentUserId, Boolean(exam && isEnrolled));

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

  if (examDetailQuery.isSuccess && !isEnrolled) {
    return (
      <div className={styles.statePage}>
        <div className={styles.state}>
          <Empty description={t("notEnrolled")} />
          <Button
            appearance="primary"
            onClick={() => navigate(buildPath(`/exams/${examId}`))}>
            {t("backToDetail")}
          </Button>
        </div>
      </div>
    );
  }

  if (examDetailQuery.isPending || isPending || paper === null || attemptId === null) {
    if (examDetailQuery.isError || isError) {
      return (
        <div className={styles.statePage}>
          <ApiErrorState
            title={t("error")}
            error={examDetailQuery.error ?? error}
            onRetry={() => {
              void examDetailQuery.refetch();
              refetch();
            }}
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
      onSubmitted={clearPaperCache}
    />
  );
};

export default ExamTakePage;
