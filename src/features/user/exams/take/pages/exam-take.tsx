import { useEffect, useMemo, useRef, useState, type FC } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Empty, Skeleton } from "antd";
import type { ExamPaperResponse } from "@/entities/viewmodels/exam-paper-response";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import { examMutationOptions, examQueryOptions } from "@/entities/queries/course-module/exam.query";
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
import { useExamAutosave } from "../hooks/use-exam-autosave";
import { useExamTimer } from "../hooks/use-exam-timer";
import { saveProgressBeacon } from "../hooks/save-progress-beacon";
import { useExamPaper } from "../hooks/use-exam-paper";
import styles from "./exam-take.module.scss";

interface ExamTakeRunnerProps {
  examId: number;
  attemptId: number;
  paper: ExamPaperResponse;
  courseId: number | null;
  onSubmitted: () => void;
}

// Cross-mount guard for the expiry autosubmit: StrictMode double-mounts the
// runner in dev, and both mounts can observe isExpired on first paint.
// submittedRef is per-mount, so this module-level set dedups by attempt.
const autoSubmittedAttemptIds = new Set<number>();

const ExamTakeRunner: FC<ExamTakeRunnerProps> = ({
  examId,
  attemptId,
  paper,
  courseId,
  onSubmitted,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { buildPath, language, navigate } = useLocaleRouter();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);
  // Draft answers persisted by SaveProgress on re-entry (reuse open attempt).
  const initialAnswers = useMemo(() => {
    const entries: Array<[number, number]> = [];
    for (const question of paper.questions) {
      if (question.selectedOptionId !== null && question.selectedOptionId !== undefined) {
        entries.push([question.questionId, question.selectedOptionId]);
      }
    }
    return Object.fromEntries(entries);
  }, [paper]);
  const {
    answers,
    marked,
    current,
    total,
    answeredCount,
    selectAnswer,
    toggleMark,
    goTo,
  } = useExamAnswers(paper.questions, initialAnswers);
  const timer = useExamTimer(paper.startAt, paper.durationMinutes);
  const submitMutation = useMutation(examMutationOptions.submit(queryClient));
  const [confirming, setConfirming] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const submittedRef = useRef(false);
  const abandonedRef = useRef(false);
  useExamAutosave({
    examId,
    attemptId,
    viewerId: currentUserId,
    answers,
    submittedRef,
  });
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

  const exitTarget =
    courseId != null ? `/courses/${courseId}` : `/exams/${examId}`;
  const confirmExit = () => {
    if (abandonedRef.current) {
      navigate(buildPath(exitTarget), { replace: true });
      return;
    }
    abandonedRef.current = true;
    setConfirmingExit(false);
    // A submit is in flight (or already sent): it owns the outcome. Skip the
    // draft beacon so PUT answers cannot race the final POST SubmitExam
    // (unique AttemptAnswers per question).
    if (submittedRef.current || submitting) {
      navigate(buildPath(exitTarget), { replace: true });
      return;
    }
    // Keep the attempt for resume: persist the latest draft, then leave.
    // Drop this paper cache so re-entry refetches through CreatePaper
    // (Start spawns new, Continue resumes by attemptId).
    saveProgressBeacon(attemptId, answers);
    void queryClient.removeQueries({
      // Prefix key: drops every paper variant for this exam + viewer (Start
      // and Continue) so re-entry refetches through CreatePaper.
      queryKey: [...courseQueryKeys.exams(), "paper", examId, currentUserId],
    });
    navigate(buildPath(exitTarget), { replace: true });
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
          // Replace: back from the result lands on detail instead of
          // re-entering the submitted attempt (which would 400-divert away).
          const resultSuffix = courseId != null ? `?courseId=${courseId}` : "";
          navigate(
            buildPath(`/exams/${examId}/attempts/${attemptId}${resultSuffix}`),
            {
              replace: true,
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
            },
          );
        },
        onError: (error) => {
          // 409 = loser of a concurrent submit race (timer autosubmit vs manual
          // submit vs history settle): the winner already committed, so show
          // the settled result instead of an error loop. Keep submittedRef so
          // no further submit can fire. The result page refetches by attemptId.
          if (getApiError(error).status === 409) {
            onSubmitted();
            toast.success(t("alreadySubmitted"));
            const resultSuffix = courseId != null ? `?courseId=${courseId}` : "";
            navigate(
              buildPath(`/exams/${examId}/attempts/${attemptId}${resultSuffix}`),
              {
                replace: true,
              },
            );
            return;
          }
          submittedRef.current = false;
          setConfirming(false);
          toast.error(getApiError(error).message || t("submitError"));
        },
      },
    );
  };

  useEffect(() => {
    if (!timer.isExpired || submittedRef.current) return;
    if (autoSubmittedAttemptIds.has(attemptId)) return;
    autoSubmittedAttemptIds.add(attemptId);
    toast.success(t("autoSubmitted"));
    doSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.isExpired, attemptId]);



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
  const { buildPath, navigate, searchParams } = useLocaleRouter();
  const { id } = useParams();
  const parsedId = Number(id);
  const examId =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : 0;
  const parsedCourseId = Number(searchParams.get("courseId"));
  const courseId =
    Number.isInteger(parsedCourseId) && parsedCourseId > 0
      ? parsedCourseId
      : null;
  const parsedAttemptId = Number(searchParams.get("attemptId"));
  const resumeAttemptId =
    Number.isInteger(parsedAttemptId) && parsedAttemptId > 0
      ? parsedAttemptId
      : null;
  const isResume = resumeAttemptId !== null;
  // Lock the loading message to the initial entry intent so syncing ?attemptId=
  // after Start never flips "creating" into "resuming".
  const [initialIsResume] = useState(() => isResume);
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
    useExamPaper(examId, currentUserId, Boolean(exam && isEnrolled), resumeAttemptId);
  const queryClient = useQueryClient();
  const syncedAttemptRef = useRef<number | null>(null);
  const divertedRef = useRef(false);

  // After a Start (bare /take URL) creates attempt N, remember it in the URL
  // so reload / forward / bfcache restore mounts Continue and resumes the
  // same attempt instead of spawning a new one. The Continue cache entry is
  // seeded with the Start response, so no second POST is sent (BE rate limit
  // is 1 req/60s/user/exam). The lifetime count grew by one, so mark it
  // stale for the next detail visit. Guarded for StrictMode double effects.
  useEffect(() => {
    if (isResume || paper === null || attemptId === null) return;
    if (searchParams.get("attemptId") !== null) return;
    if (syncedAttemptRef.current === attemptId) return;
    syncedAttemptRef.current = attemptId;
    queryClient.setQueryData(
      courseQueryKeys.examPaper(examId, currentUserId, attemptId),
      { attemptId, paper },
    );
    void queryClient.invalidateQueries({
      queryKey: courseQueryKeys.examAttemptCount(examId, currentUserId),
    });
    const takeSuffix = courseId != null ? `&courseId=${courseId}` : "";
    navigate(
      buildPath(`/exams/${examId}/take?attemptId=${attemptId}${takeSuffix}`),
      {
        replace: true,
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isResume, paper, attemptId]);

  // A resumed attempt that is already submitted (e.g. submitted in another
  // tab) or gone answers Continue with 400/404 and no paper. Toast once and
  // divert to history, where Pagination shows the settled truth.
  useEffect(() => {
    if (!isResume || !isError || examDetailQuery.isError || paper !== null) return;
    const divertError = getApiError(error);
    if (divertError.status !== 400 && divertError.status !== 404) return;
    if (divertedRef.current) return;
    divertedRef.current = true;
    toast.error(divertError.message);
    navigate(buildPath(`/exams/${examId}/history`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isResume, isError, paper]);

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
      const paperError = isError && !examDetailQuery.isError ? getApiError(error) : null;
      // Continue hit an expired attempt: BE already auto-submitted it and
      // returns 410 without a paper. Send the user back to history, where
      // Pagination settles the record to Submitted on read.
      if (paperError?.status === 410) {
        return (
          <div className={styles.statePage}>
            <div className={styles.state}>
              <Empty description={t("expired")} />
              <p className={styles.loadingHint}>{t("expiredDescription")}</p>
              <Button
                appearance="primary"
                onClick={() => navigate(buildPath(`/exams/${examId}/history`))}
              >
                {t("backToHistory")}
              </Button>
            </div>
          </div>
        );
      }
      // Resume divert (400/404) is handled by the effect above; hold the
      // loading state instead of flashing an error before navigating away.
      if (
        isResume &&
        (paperError?.status === 400 || paperError?.status === 404)
      ) {
        return (
          <div
            aria-busy="true"
            aria-label={t("loading")}
            className={styles.statePage}
          >
            <p className={styles.loadingHint}>
              <TimerIcon aria-hidden focusable={false} />
              {t("resumingPaper")}
            </p>
            <Skeleton active paragraph={{ rows: 6 }} title />
          </div>
        );
      }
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
          {initialIsResume ? t("resumingPaper") : t("creatingPaper")}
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
      courseId={courseId}
      onSubmitted={clearPaperCache}
    />
  );
};

export default ExamTakePage;
