import { useQuery, useQueryClient } from "@tanstack/react-query";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";

/**
 * Exam paper keyed by examId + viewerId + resume attemptId: every mount
 * shares one request and retries refetch the same key. Keying by viewer
 * prevents reusing another account's cached paper on a shared machine.
 * Start (no attemptId) sends IsNew true and always spawns a new attempt;
 * Continue (attemptId from history) sends IsNew false and resumes that exact
 * attempt. Leaving the page without submitting only saves a draft, so the
 * cache is dropped on exit and re-entry refetches through CreatePaper.
 */
export const useExamPaper = (
  examId: number,
  viewerId: string | null = null,
  enabled = true,
  resumeAttemptId?: number | null,
) => {
  const queryClient = useQueryClient();
  const normalizedResumeId =
    typeof resumeAttemptId === "number" && resumeAttemptId > 0
      ? resumeAttemptId
      : null;
  const paperQuery = useQuery({
    ...examQueryOptions.paper(examId, viewerId, normalizedResumeId),
    enabled: examId > 0 && enabled,
    placeholderData: (previousData) => previousData,
  });

  const clearPaperCache = () => {
    void queryClient.removeQueries({
      queryKey: courseQueryKeys.examPaper(examId, viewerId, normalizedResumeId),
    });
  };

  return {
    attemptId: paperQuery.data?.attemptId ?? null,
    paper: paperQuery.data?.paper ?? null,
    isPending: paperQuery.isPending,
    isError: paperQuery.isError,
    error: paperQuery.error,
    isFetching: paperQuery.isFetching,
    refetch: () => {
      void paperQuery.refetch();
    },
    clearPaperCache,
  };
};
