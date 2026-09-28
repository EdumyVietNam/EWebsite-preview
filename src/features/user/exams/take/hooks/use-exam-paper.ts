import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ExamPaperResponse } from "@/entities/viewmodels/exam-paper-response";
import {
  examMutationOptions,
  examQueryOptions,
} from "@/entities/queries/course-module/exam.query";

interface CachedPaper {
  attemptId: number;
  paper: ExamPaperResponse;
}

export const examPaperCacheKey = (examId: number) => `exam-paper:${examId}`;

const readCachedPaper = (examId: number): CachedPaper | null => {
  try {
    const raw = sessionStorage.getItem(examPaperCacheKey(examId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPaper;
    if (
      parsed &&
      typeof parsed.attemptId === "number" &&
      parsed.paper?.examId === examId &&
      Array.isArray(parsed.paper.questions)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

/** Guards StrictMode double-effects and remounts from spawning extra attempts. */
const paperCreationStarted = new Set<number>();

export const clearCachedPaper = (examId: number) => {
  paperCreationStarted.delete(examId);
  try {
    sessionStorage.removeItem(examPaperCacheKey(examId));
  } catch {
    // Storage may be unavailable; the paper simply won't survive reloads.
  }
};

/**
 * Creates the exam paper exactly once per exam. A successful paper is cached
 * in sessionStorage so a reload resumes the same attempt instead of spawning
 * a new one. There is no server-side save-draft API.
 */
export const useExamPaper = (examId: number) => {
  const queryClient = useQueryClient();
  const [cached, setCached] = useState<CachedPaper | null>(() =>
    examId > 0 ? readCachedPaper(examId) : null,
  );
  const [retryTick, setRetryTick] = useState(0);
  const createPaperMutation = useMutation(
    examMutationOptions.createPaper(queryClient),
  );
  const readinessQuery = useQuery(examQueryOptions.readiness(examId));

  useEffect(() => {
    if (examId <= 0 || cached !== null || paperCreationStarted.has(examId))
      return;
    paperCreationStarted.add(examId);
    createPaperMutation.mutate(
      { examId },
      {
        onError: () => {
          paperCreationStarted.delete(examId);
        },
        onSuccess: (paper) => {
          const next = { attemptId: paper.attemptId, paper };
          try {
            sessionStorage.setItem(
              examPaperCacheKey(examId),
              JSON.stringify(next),
            );
          } catch {
            // Ignore storage failures; the attempt still works in-memory.
          }
          setCached(next);
        },
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId, cached, retryTick]);

  const retry = () => {
    paperCreationStarted.delete(examId);
    createPaperMutation.reset();
    setRetryTick((tick) => tick + 1);
  };

  return {
    attemptId: cached?.attemptId ?? null,
    paper: cached?.paper ?? null,
    isPending:
      cached === null &&
      (createPaperMutation.isPending || createPaperMutation.isIdle),
    isError: cached === null && createPaperMutation.isError,
    error: createPaperMutation.error,
    retry,
    readiness: readinessQuery.data ?? null,
  };
};
