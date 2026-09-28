import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { examMutationOptions, examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { examAttemptQueryOptions } from "@/entities/queries/course-module/exam-attempt.query";
import { enrollmentQueryOptions } from "@/entities/queries/course-module/enrollment.query";
import { getApiError } from "@/shared/api/api-error";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";

/**
 * Exam detail source of truth.
 * BE has no public GET /api/v2/Exam/:id (only Instructor/:id and Review/:id,
 * both require elevated rights), so the detail is resolved by finding the id
 * inside a pagination page first — Pagination is proven public — then falling
 * back to getActive(), which requires authentication on BE. Either source
 * succeeding counts; only both failing surfaces an error.
 * If BE later adds a public detail endpoint, only this hook changes.
 */
export const useExamDetail = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examDetail,
  });
  const { buildPath, navigate } = useLocaleRouter();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const parsedId = Number(id);
  const examId =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : 0;
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const isAuthenticated = sessionStatus === "authenticated";
  const [addingId, setAddingId] = useState<number | null>(null);
  const [buyingId, setBuyingId] = useState<number | null>(null);

  const primaryQuery = useQuery({
    ...examQueryOptions.pagination({
      pageNumber: 1,
      pageSize: 50,
      keyword: null,
    }),
    enabled: examId > 0,
  });
  const primaryFound =
    (primaryQuery.data?.records ?? []).find(
      (exam) => exam.id === examId,
    ) ?? null;
  const needsFallback =
    examId > 0 &&
    ((primaryQuery.isSuccess && primaryFound === null) ||
      primaryQuery.isError);
  const fallbackQuery = useQuery({
    ...examQueryOptions.getActive(),
    enabled: needsFallback,
  });
  const fallbackFound =
    fallbackQuery.data?.find((exam) => exam.id === examId) ?? null;
  const exam = primaryFound ?? fallbackFound;

  const ownedQuery = useQuery({
    ...examQueryOptions.ownExamsPagination({
      pageNumber: 1,
      pageSize: 50,
      keyword: null,
    }),
    enabled: isAuthenticated,
  });
  const ownedRecord =
    (ownedQuery.data?.records ?? []).find(
      (record) => record.id === examId,
    ) ?? null;

  const cartQuery = useQuery({
    ...enrollmentQueryOptions.getCart(),
    enabled: isAuthenticated,
  });
  const isInCart =
    cartQuery.data?.exams.some((item) => item.examId === examId) ?? false;

  const attemptsQuery = useQuery({
    ...examAttemptQueryOptions.pagination({
      paging: { pageNumber: 1, pageSize: 1 },
      filters: { examId },
    }),
    enabled: isAuthenticated && examId > 0,
  });
  const attemptsTotal = isAuthenticated
    ? (attemptsQuery.data?.totalRecords ?? null)
    : null;
  // OwnExamsPagination currently requires the Instructor role (see
  // docs/api-reference.md), so students get a 403 here. A past attempt proves
  // enrollment, because BE only creates papers for enrolled users.
  const isOwned =
    ownedRecord !== null ||
    (ownedQuery.isError && (attemptsTotal ?? 0) > 0);

  const addToCartMutation = useMutation(
    examMutationOptions.addToCart(queryClient),
  );
  const buyNowMutation = useMutation(
    examMutationOptions.addToCart(queryClient),
  );

  const redirectToLogin = () => {
    const returnUrl = `${location.pathname}${location.search}`;
    navigate(
      `${buildPath("/login")}?returnUrl=${encodeURIComponent(returnUrl)}`,
    );
  };

  const addToCart = (targetId: number = examId) => {
    if (targetId === 0 || addingId !== null || buyingId !== null) return;
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    setAddingId(targetId);
    addToCartMutation.mutate(targetId, {
      onSuccess: () => toast.success(t("addedToCart")),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () =>
        setAddingId((current) => (current === targetId ? null : current)),
    });
  };

  const buyNow = (targetId: number = examId) => {
    if (targetId === 0 || addingId !== null || buyingId !== null) return;
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    setBuyingId(targetId);
    buyNowMutation.mutate(targetId, {
      onSuccess: () =>
        navigate(
          `${buildPath("/cart")}?focus=${encodeURIComponent(`exam:${targetId}`)}`,
        ),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () =>
        setBuyingId((current) => (current === targetId ? null : current)),
    });
  };

  const startExam = () => {
    if (examId === 0) return;
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    navigate(buildPath(`/exams/${examId}/take`));
  };

  const viewHistory = () => {
    if (examId === 0) return;
    navigate(buildPath(`/exams/${examId}/history`));
  };

  const goToCart = () => {
    navigate(
      `${buildPath("/cart")}?focus=${encodeURIComponent(`exam:${examId}`)}`,
    );
  };

  const isPending =
    examId > 0 &&
    (primaryQuery.isPending || (needsFallback && fallbackQuery.isPending));
  const isError =
    examId > 0 &&
    exam === null &&
    !isPending &&
    (primaryQuery.isError || fallbackQuery.isError);
  const error = primaryQuery.error ?? fallbackQuery.error;
  const isFetching = primaryQuery.isFetching || fallbackQuery.isFetching;
  const refetch = () => {
    void primaryQuery.refetch();
    if (needsFallback) void fallbackQuery.refetch();
  };

  return {
    examId,
    exam,
    isPending,
    isError,
    error,
    isFetching,
    refetch,
    isOwned,
    ownedAt: ownedRecord?.enrolledAt ?? null,
    isInCart,
    attemptsTotal,
    addingId,
    buyingId,
    adding: addingId === examId,
    buying: buyingId === examId,
    addToCart,
    buyNow,
    startExam,
    viewHistory,
    goToCart,
  };
};
