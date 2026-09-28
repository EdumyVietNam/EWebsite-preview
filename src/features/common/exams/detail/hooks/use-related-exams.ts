import { useQuery } from "@tanstack/react-query";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";

interface UseRelatedExamsParams {
  examId: number;
  examCategoryId: number | null;
  type: ExamResponse["type"];
}

/** Similar exams from the same getActive() cache, excluding the current one. */
export const useRelatedExams = ({
  examId,
  examCategoryId,
  type,
}: UseRelatedExamsParams) => {
  const activeQuery = useQuery(examQueryOptions.getActive());
  const related =
    activeQuery.data
      ?.filter((exam) => {
        if (exam.id === examId) return false;
        if (examCategoryId !== null && exam.examCategoryId === examCategoryId)
          return true;
        return exam.type === type;
      })
      .slice(0, 3) ?? [];

  return {
    related,
    isPending: activeQuery.isPending,
    isError: activeQuery.isError,
    error: activeQuery.error,
    isFetching: activeQuery.isFetching,
    refetch: activeQuery.refetch,
  };
};
