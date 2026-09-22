import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { courseMutationOptions, courseQueryOptions } from "@/entities";
import { getApiError } from "@/shared/api";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter, useTranslationCustom } from "@/shared/hooks";
import { useAuthStore } from "@/shared/stores";
import { toast } from "@/shared/ui";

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
  const sessionStatus = useAuthStore((state) => state.sessionStatus);

  const courseQuery = useQuery(courseQueryOptions.getById(validId));
  const addToCartMutation = useMutation(
    courseMutationOptions.addToCart(queryClient),
  );

  const addToCart = (isFree: boolean) => {
    if (validId === 0 || adding) return;
    if (sessionStatus !== "authenticated") {
      const returnUrl = `${location.pathname}${location.search}`;
      navigate(
        `${buildPath("/login")}?returnUrl=${encodeURIComponent(returnUrl)}`,
      );
      return;
    }
    setAdding(true);
    addToCartMutation.mutate(validId, {
      onSuccess: () =>
        toast.success(t(isFree ? "enrolledInFree" : "addedToCart")),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () => setAdding(false),
    });
  };

  return {
    courseId: validId,
    course: courseQuery.data ?? null,
    isPending: courseQuery.isPending,
    isError: courseQuery.isError,
    refetch: courseQuery.refetch,
    adding,
    addToCart,
  };
};
