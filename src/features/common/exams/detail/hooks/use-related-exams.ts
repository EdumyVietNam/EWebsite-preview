import { useQuery } from "@tanstack/react-query";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";

interface UseRelatedExamsParams {
  examId: number;
  examCategoryId: number | null;
  type: ExamResponse["type"];
}

/** Similar exams from a public pagination page, excluding the current one. */
export const useRelatedExams = ({
  examId,
  examCategoryId,
  type,
}: UseRelatedExamsParams) => {
  const listQuery = useQuery(
    examQueryOptions.pagination({
      pageNumber: 1,
      pageSize: 50,
      keyword: null,
    }),
  );
  const related =
    listQuery.data?.records
      ?.filter((exam) => {
        if (exam.id === examId) return false;
        if (examCategoryId !== null && exam.examCategoryId === examCategoryId)
          return true;
        return exam.type === type;
      })
      .slice(0, 3) ?? [];

  return {
    related,
    isPending: listQuery.isPending,
    isError: listQuery.isError,
    error: listQuery.error,
    isFetching: listQuery.isFetching,
    refetch: listQuery.refetch,
  };
};
