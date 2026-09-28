import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { courseMutationOptions, courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { courseProgressQueryOptions } from "@/entities/queries/course-module/course-progress.query";
import { getApiError } from "@/shared/api/api-error";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";

export const useCourseDetail = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath, navigate } = useLocaleRouter();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const courseId = Number(id);
  const validId = Number.isInteger(courseId) && courseId > 0 ? courseId : 0;
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const isAuthenticated = sessionStatus === "authenticated";

  const courseQuery = useQuery(courseQueryOptions.getById(validId));
  // Nguồn xác định quyền sở hữu: backend chỉ trả progress cho khóa đã ghi danh.
  // Query lỗi (chưa mua/chưa đăng nhập) => coi như chưa sở hữu, không chặn page.
  const progressQuery = useQuery({
    ...courseProgressQueryOptions.getByCourse(validId),
    enabled: isAuthenticated && validId > 0,
    retry: false,
  });
  const addToCartMutation = useMutation(
    courseMutationOptions.addToCart(queryClient),
  );
  const buyNowMutation = useMutation(
    courseMutationOptions.addToCart(queryClient),
  );

  const redirectToLogin = () => {
    const returnUrl = `${location.pathname}${location.search}`;
    navigate(
      `${buildPath("/login")}?returnUrl=${encodeURIComponent(returnUrl)}`,
    );
  };

  const addToCart = () => {
    if (validId === 0 || adding || buying) return;
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    setAdding(true);
    addToCartMutation.mutate(validId, {
      onSuccess: () => toast.success(t("addedToCart")),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () => setAdding(false),
    });
  };

  const buyNow = () => {
    if (validId === 0 || adding || buying) return;
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    setBuying(true);
    buyNowMutation.mutate(validId, {
      onSuccess: () =>
        navigate(
          `${buildPath("/cart")}?focus=${encodeURIComponent(`course:${validId}`)}`,
        ),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () => setBuying(false),
    });
  };

  const goToLearn = () => {
    if (validId === 0) return;
    navigate(buildPath(`/courses/${validId}/learn`));
  };

  return {
    courseId: validId,
    course: courseQuery.data ?? null,
    isPending: courseQuery.isPending,
    isError: courseQuery.isError,
    error: courseQuery.error,
    isFetching: courseQuery.isFetching,
    refetch: courseQuery.refetch,
    isOwned: progressQuery.data != null,
    isOwnershipLoading: progressQuery.isPending,
    adding,
    buying,
    addToCart,
    buyNow,
    goToLearn,
  };
};
