import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import type { ExamResultQuestionResponse } from "@/entities/viewmodels/exam-result-question-response";
import { examAttemptQueryOptions } from "@/entities/queries/course-module/exam-attempt.query";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";

export interface ExamResultView {
  attemptId: number;
  examId: number;
  title: string;
  score: number | null;
  maxScore: number | null;
  passingScore: number | null;
  passed: boolean | null;
  totalQuestions: number | null;
  totalCorrect: number | null;
  totalWrong: number | null;
  totalSkipped: number | null;
  durationSec: number | null;
  questions: ExamResultQuestionResponse[] | null;
  certificateNumber: string | null;
  isFull: boolean;
  result: ExamResultResponse | null;
}

interface ResultLocationState {
  result?: ExamResultResponse;
}

const durationBetween = (start: string, end: string | null) => {
  if (end === null) return null;
  const seconds = Math.floor(
    (new Date(end).getTime() - new Date(start).getTime()) / 1000,
  );
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
};

const fromFullResult = (result: ExamResultResponse): ExamResultView => ({
  attemptId: result.attemptId,
  examId: result.examId,
  title: result.title,
  score: result.score,
  maxScore: result.maxScore,
  passingScore: result.passingScore,
  passed: result.passed,
  totalQuestions: result.totalQuestions,
  totalCorrect: result.totalCorrect,
  totalWrong: result.questions.filter(
    (question) =>
      !question.isCorrect && question.selectedOptionIds.length > 0,
  ).length,
  totalSkipped: result.questions.filter(
    (question) => question.selectedOptionIds.length === 0,
  ).length,
  durationSec: durationBetween(result.startAt, result.submitAt),
  questions: result.questions,
  certificateNumber: result.certificateNumber,
  isFull: true,
  result,
});

/**
 * Prefers the ExamResultResponse forwarded after submit. On reload or
 * deep-link it falls back to ExamAttemptResponse (score/summary only —
 * per-question correctness is unavailable there, so the palette and the
 * review page stay hidden until a full result exists).
 */
export const useExamResult = () => {
  const { id, attemptId: attemptParam } = useParams();
  const parsedExam = Number(id);
  const parsedAttempt = Number(attemptParam);
  const examId =
    Number.isInteger(parsedExam) && parsedExam > 0 ? parsedExam : 0;
  const attemptId =
    Number.isInteger(parsedAttempt) && parsedAttempt > 0
      ? parsedAttempt
      : 0;
  const location = useLocation();
  const forwarded =
    (location.state as ResultLocationState | null)?.result ?? null;
  const hasFullResult =
    forwarded !== null &&
    forwarded.attemptId === attemptId &&
    forwarded.examId === examId;

  const attemptQuery = useQuery({
    ...examAttemptQueryOptions.getById(attemptId),
    enabled: examId > 0 && attemptId > 0 && !hasFullResult,
  });
  const activeQuery = useQuery({
    ...examQueryOptions.getActive(),
    enabled: examId > 0 && attemptId > 0 && !hasFullResult,
  });

  if (examId === 0 || attemptId === 0) {
    return {
      examId,
      attemptId,
      view: null,
      mismatched: false,
      isPending: false,
      isError: false,
      error: null,
      isFetching: false,
      refetch: () => {},
    };
  }

  if (hasFullResult && forwarded !== null) {
    return {
      examId,
      attemptId,
      view: fromFullResult(forwarded),
      isPending: false,
      isError: false,
      error: null,
      isFetching: false,
      refetch: () => {},
    };
  }

  const attempt = attemptQuery.data ?? null;
  const exam = activeQuery.data?.find((item) => item.id === examId) ?? null;
  const mismatched = attempt !== null && attempt.examId !== examId;

  const view: ExamResultView | null =
    attempt === null || mismatched
      ? null
      : {
          attemptId: attempt.id,
          examId: attempt.examId,
          title: exam?.title ?? "",
          score: attempt.score,
          maxScore: exam?.maxScore ?? null,
          passingScore: attempt.passingScoreSnapshot,
          passed: null,
          totalQuestions: attempt.totalQuestions,
          totalCorrect: attempt.totalCorrect,
          totalWrong: null,
          totalSkipped: null,
          durationSec: durationBetween(attempt.startAt, attempt.submitAt),
          questions: null,
          certificateNumber: null,
          isFull: false,
          result: null,
        };

  return {
    examId,
    attemptId,
    view,
    mismatched,
    isPending: attemptQuery.isPending,
    isError:
      attemptQuery.isError || (attemptQuery.isSuccess && view === null),
    error: attemptQuery.error,
    isFetching: attemptQuery.isFetching || activeQuery.isFetching,
    refetch: () => {
      void attemptQuery.refetch();
      void activeQuery.refetch();
    },
  };
};
