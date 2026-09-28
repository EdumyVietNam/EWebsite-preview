import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import type { ExamResultQuestionResponse } from "@/entities/viewmodels/exam-result-question-response";
import { examAttemptQueryOptions } from "@/entities/queries/course-module/exam-attempt.query";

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

interface ResultPaperOption {
  id: number;
  content: string;
}

export interface ResultPaperOptionsSnapshot {
  questionId: number;
  options: ResultPaperOption[];
}

export interface ResultLocationState {
  result?: ExamResultResponse;
  paperOptions?: ResultPaperOptionsSnapshot[];
  initialQuestion?: number;
}

const durationBetween = (start: string, end: string | null) => {
  if (end === null) return null;
  const seconds = Math.floor(
    (new Date(end).getTime() - new Date(start).getTime()) / 1000,
  );
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
};

const resolvePassed = (
  passed: boolean | null,
  score: number | null,
  passingScore: number | null,
): boolean | null => {
  if (passed !== null) return passed;
  // Never congratulate on a guess: without a passing bar, default to fail.
  if (score === null || passingScore === null) return false;
  return score >= passingScore;
};

const fromFullResult = (result: ExamResultResponse): ExamResultView => ({
  attemptId: result.attemptId,
  examId: result.examId,
  title: result.title,
  score: result.score,
  maxScore: result.maxScore,
  passingScore: result.passingScore,
  passed: resolvePassed(result.passed, result.score, result.passingScore),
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
 * deep-link it re-reads the full result from
 * GET /api/v2/ExamAttempt/:id/Result, so the palette and the review page
 * work everywhere — not just right after submitting.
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

  const resultQuery = useQuery({
    ...examAttemptQueryOptions.getResult(attemptId),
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

  const fetched = resultQuery.data ?? null;
  const mismatched = fetched !== null && fetched.examId !== examId;

  const view: ExamResultView | null =
    fetched === null || mismatched ? null : fromFullResult(fetched);

  return {
    examId,
    attemptId,
    view,
    mismatched,
    isPending: resultQuery.isPending,
    isError:
      resultQuery.isError || (resultQuery.isSuccess && view === null),
    error: resultQuery.error,
    isFetching: resultQuery.isFetching,
    refetch: () => {
      void resultQuery.refetch();
    },
  };
};
