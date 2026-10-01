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
import { BusinessStatus, GeneralStatus } from "@/shared/constants";

/** Loads a single exam and its current user's enrollment from the detail API. */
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
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);
  const roles = useAuthStore((state) => state.roles);
  const isAuthenticated = sessionStatus === "authenticated";
  const [addingId, setAddingId] = useState<number | null>(null);
  const [buyingId, setBuyingId] = useState<number | null>(null);

  const detailQuery = useQuery(examQueryOptions.getById(examId, currentUserId));
  const exam = detailQuery.data ?? null;

  const cartQuery = useQuery({
    ...enrollmentQueryOptions.getCart(),
    enabled: isAuthenticated,
  });
  const isInCart =
    cartQuery.data?.exams.some((item) => item.examId === examId) ?? false;

  // True lifetime total (BE Count includes soft-deleted rows and never caps).
  // Pure read with no settle side-effect; history reads still settle expired
  // opens, so nothing is lost by dropping the old pageSize-1 pagination probe.
  const attemptsCountQuery = useQuery({
    ...examAttemptQueryOptions.count(examId, currentUserId),
    enabled: isAuthenticated && examId > 0 && currentUserId !== null,
  });
  const attemptsTotal = isAuthenticated
    ? (attemptsCountQuery.data?.total ?? null)
    : null;
  const ownedAt = exam?.enrolledAt ?? null;
  const isCreator = Boolean(currentUserId && exam?.creatorId === currentUserId);
  const isAdmin = roles.includes("Admin");
  const isOwned = ownedAt != null || isCreator || isAdmin;
  const canStartExam = exam?.status === GeneralStatus.Active &&
    exam.businessStatus === BusinessStatus.Published;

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
    examId > 0 && exam === null && detailQuery.isPending;

  const isError =
    examId > 0 && exam === null && !isPending && detailQuery.isError;

  const error = detailQuery.error;
  const isFetching = detailQuery.isFetching;

  const refetch = () => {
    void detailQuery.refetch();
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
    ownedAt,
    canStartExam,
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
