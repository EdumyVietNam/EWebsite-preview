import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateExamCommentRequest } from "@/entities/dtos/create-exam-comment-request";
import type { UpdateExamCommentRequest } from "@/entities/dtos/update-exam-comment-request";
import {
  examCommentMutationOptions,
  examCommentQueryOptions,
} from "@/entities/queries/course-module/exam-comment.query";
import { getApiError } from "@/shared/api/api-error";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";

/** Root comments, 10 per page; replies ride nested in each record. */
export const examCommentsPageSize = PAGINATION_CONFIG.pageSize.default;
export const useExamComments = (examId: number) => {
  const queryClient = useQueryClient();
  const { buildPath, navigate } = useLocaleRouter();
  const location = useLocation();
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const claims = useAuthStore((state) => state.claims);
  const currentUser = useAuthStore((state) => state.currentUser);
  const isAuthenticated = sessionStatus === "authenticated";
  const currentUserId = claims?.userId ?? currentUser?.id ?? null;
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);

  const commentsQuery = useQuery(
    examCommentQueryOptions.pagination({
      examId,
      pageNumber: page,
      pageSize: examCommentsPageSize,
    }),
  );
  // The backend allows a single rating per user per exam (latest wins in the
  // aggregate), so the root form hides its Rate selector once the user rates.
  const mineQuery = useQuery({
    ...examCommentQueryOptions.getByUser({
      userId: currentUserId ?? "",
      examId,
    }),
    enabled: isAuthenticated && currentUserId !== null && examId > 0,
  });
  const ownRating =
    [...(mineQuery.data ?? [])]
      .filter(
        (comment) =>
          comment.parentCommentId === null && comment.rating !== null,
      )
      .sort((a, b) => b.id - a.id)[0]?.rating ?? null;

  const createMutation = useMutation(
    examCommentMutationOptions.create(queryClient),
  );
  const updateMutation = useMutation(
    examCommentMutationOptions.update(queryClient),
  );
  const deleteMutation = useMutation(
    examCommentMutationOptions.delete(queryClient),
  );

  const redirectToLogin = () => {
    const returnUrl = `${location.pathname}${location.search}`;
    navigate(
      `${buildPath("/login")}?returnUrl=${encodeURIComponent(returnUrl)}`,
    );
  };

  const createComment = (
    payload: CreateExamCommentRequest,
    onSuccess?: () => void,
  ) => {
    createMutation.mutate(payload, {
      onSuccess: () => {
        if (payload.parentCommentId == null) {
          setPage(PAGINATION_CONFIG.initialPage);
        }
        onSuccess?.();
      },
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  const updateComment = (
    id: number,
    payload: UpdateExamCommentRequest,
    onSuccess?: () => void,
  ) => {
    updateMutation.mutate(
      { id, payload },
      {
        onSuccess: () => onSuccess?.(),
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  const deleteComment = (id: number) => {
    deleteMutation.mutate(id, {
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  return {
    page,
    setPage,
    pageSize: examCommentsPageSize,
    comments: commentsQuery.data?.records ?? [],
    total: commentsQuery.data?.totalRecords ?? 0,
    isPending: commentsQuery.isPending,
    isError: commentsQuery.isError,
    error: commentsQuery.error,
    isFetching: commentsQuery.isFetching,
    refetch: commentsQuery.refetch,
    isAuthenticated,
    currentUserId,
    ownRating,
    isMinePending: mineQuery.isPending,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    deletingId: deleteMutation.isPending ? deleteMutation.variables : null,
    createComment,
    updateComment,
    deleteComment,
    redirectToLogin,
  };
};
