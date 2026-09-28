import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  courseCommentMutationOptions,
  courseCommentQueryOptions,
} from "@/entities/queries/course-module/course-comment.query";
import { getApiError } from "@/shared/api/api-error";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";

/** Bình luận cấp cha mặc định 10 mục/trang theo yêu cầu nghiệp vụ. */
export const courseCommentsPageSize = PAGINATION_CONFIG.pageSize.default;

/**
 * Trả lời tải tối đa trong một lần mở rộng. Backend giới hạn page size
 * course module ở 20 nên không xin quá con số này.
 */
export const courseCommentRepliesPageSize = 20;

export interface CourseCommentFormValues {
  content: string;
  rating: number | null;
}

const mapCommentFieldError = (
  error: unknown,
  setContentError: (message: string) => void,
  fallbackMessage: string,
) => {
  const apiError = getApiError(error);
  const fieldErrors = apiError.fieldErrors;
  if (fieldErrors) {
    const contentKey = Object.keys(fieldErrors).find(
      (field) => field.toLowerCase() === "content",
    );
    if (contentKey) {
      const messages = fieldErrors[contentKey];
      if (messages.length > 0) {
        setContentError(messages[0]);
        return;
      }
    }
  }
  toast.error(apiError.message || fallbackMessage);
};

export const useCourseComments = (courseId: number) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath, navigate } = useLocaleRouter();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);
  const isAuthenticated = sessionStatus === "authenticated";

  const commentsQuery = useQuery(
    courseCommentQueryOptions.pagination({
      courseId,
      pageNumber: page,
      pageSize: courseCommentsPageSize,
    }),
  );
  const createMutation = useMutation(
    courseCommentMutationOptions.create(queryClient),
  );
  const updateMutation = useMutation(
    courseCommentMutationOptions.update(queryClient),
  );
  const deleteMutation = useMutation(
    courseCommentMutationOptions.delete(queryClient),
  );

  const schema = useMemo(
    () =>
      z.object({
        content: z.string().trim().min(1, t("comments.contentRequired")),
        rating: z.number().int().min(1).max(5).nullable(),
      }),
    [t],
  );
  const form = useForm<CourseCommentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { content: "", rating: null },
  });

  const redirectToLogin = () => {
    const returnUrl = `${location.pathname}${location.search}`;
    navigate(
      `${buildPath("/login")}?returnUrl=${encodeURIComponent(returnUrl)}`,
    );
  };

  const submitCreate = form.handleSubmit((values) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    createMutation.mutate(
      {
        courseId,
        content: values.content.trim(),
        parentCommentId: null,
        rating: values.rating,
      },
      {
        onSuccess: () => {
          form.reset();
          setPage(PAGINATION_CONFIG.initialPage);
          toast.success(t("comments.created"));
        },
        onError: (error) =>
          mapCommentFieldError(
            error,
            (message) =>
              form.setError("content", { type: "server", message }),
            t("comments.error"),
          ),
      },
    );
  });

  const submitReply = (
    parentCommentId: number,
    content: string,
    setContentError: (message: string) => void,
    onSuccess: () => void,
  ) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    createMutation.mutate(
      { courseId, content, parentCommentId, rating: null },
      {
        onSuccess: () => {
          onSuccess();
          toast.success(t("comments.created"));
        },
        onError: (error) =>
          mapCommentFieldError(error, setContentError, t("comments.error")),
      },
    );
  };

  const submitUpdate = (
    id: number,
    content: string,
    setContentError: (message: string) => void,
    onSuccess: () => void,
  ) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    updateMutation.mutate(
      { id, payload: { content } },
      {
        onSuccess: () => {
          onSuccess();
          toast.success(t("comments.updated"));
        },
        onError: (error) =>
          mapCommentFieldError(error, setContentError, t("comments.error")),
      },
    );
  };

  const removeComment = (id: number) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success(t("comments.deleted")),
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  return {
    page,
    setPage,
    comments: commentsQuery.data?.records ?? [],
    totalRecords: commentsQuery.data?.totalRecords ?? 0,
    isPending: commentsQuery.isPending,
    isFetching: commentsQuery.isFetching,
    isError: commentsQuery.isError,
    error: commentsQuery.error,
    refetch: commentsQuery.refetch,
    isAuthenticated,
    currentUserId,
    redirectToLogin,
    form,
    submitCreate,
    isCreating: createMutation.isPending,
    submitReply,
    isReplying: createMutation.isPending,
    submitUpdate,
    isUpdating: updateMutation.isPending,
    removeComment,
    isDeleting: deleteMutation.isPending,
  };
};

export type UseCourseCommentsReturn = ReturnType<typeof useCourseComments>;
