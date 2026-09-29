import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { examAttemptQueryOptions } from "@/entities/queries/course-module/exam-attempt.query";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useAuthStore } from "@/shared/stores/auth";

const HISTORY_PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;

export const useExamHistory = () => {
  const { id } = useParams();
  const parsedId = Number(id);
  const examId =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : 0;
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);

  const historyQuery = useQuery({
    ...examAttemptQueryOptions.pagination({
      paging: { pageNumber: page, pageSize: HISTORY_PAGE_SIZE },
      filters: { examId, userId: currentUserId },
    }),
    enabled: examId > 0 && currentUserId !== null,
  });
  const examQuery = useQuery(examQueryOptions.getById(examId, currentUserId));
  const exam = examQuery.data ?? null;

  return {
    examId,
    examTitle: exam?.title ?? null,
    attempts: historyQuery.data?.records ?? [],
    total: historyQuery.data?.totalRecords ?? 0,
    page,
    setPage,
    pageSize: HISTORY_PAGE_SIZE,
    isPending: historyQuery.isPending,
    isError: historyQuery.isError,
    error: historyQuery.error,
    isFetching: historyQuery.isFetching,
    refetch: historyQuery.refetch,
  };
};
