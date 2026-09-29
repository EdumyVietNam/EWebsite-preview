import { useQuery, useQueryClient } from "@tanstack/react-query";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";

/**
 * Exam paper keyed by examId + viewerId: every mount shares one request and
 * retries refetch the same key. Keying by viewer prevents reusing another
 * account's cached paper on a shared machine. Leaving the page without
 * submitting deletes the attempt (see the abandon flow in the take page),
 * so each fresh mount creates a fresh attempt.
 */
export const useExamPaper = (
  examId: number,
  viewerId: string | null = null,
  enabled = true,
) => {
  const queryClient = useQueryClient();
  const paperQuery = useQuery({
    ...examQueryOptions.paper(examId, viewerId),
    enabled: examId > 0 && enabled,
  });

  const clearPaperCache = () => {
    void queryClient.removeQueries({
      queryKey: courseQueryKeys.examPaper(examId, viewerId),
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
