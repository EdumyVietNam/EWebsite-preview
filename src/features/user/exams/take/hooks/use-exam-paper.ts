import { useQuery, useQueryClient } from "@tanstack/react-query";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";

/**
 * Exam paper keyed by examId: every mount shares one request and retries
 * refetch the same key. Leaving the page without submitting deletes the
 * attempt (see the abandon flow in the take page), so each fresh mount
 * creates a fresh attempt.
 */
export const useExamPaper = (examId: number) => {
  const queryClient = useQueryClient();
  const paperQuery = useQuery(examQueryOptions.paper(examId));

  const clearPaperCache = () => {
    void queryClient.removeQueries({
      queryKey: courseQueryKeys.examPaper(examId),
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
