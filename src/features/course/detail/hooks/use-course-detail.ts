import { useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { courseMutationOptions, courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { courseProgressQueryOptions } from "@/entities/queries/course-module/course-progress.query";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { examAttemptQueryOptions } from "@/entities/queries/course-module/exam-attempt.query";
import { catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import { catSubjectCategoryQueryOptions } from "@/entities/queries/system-module/cat-subject-category.query";
import { catTagQueryOptions } from "@/entities/queries/system-module/cat-tag.query";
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
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);
  const isAuthenticated = sessionStatus === "authenticated";

  const courseQuery = useQuery(courseQueryOptions.getById(validId, currentUserId));
  const courseTypesQuery = useQuery(catCourseTypeQueryOptions.getActive());
  const tagsQuery = useQuery(catTagQueryOptions.getActive());
  const subjectCategoriesQuery = useQuery(
    catSubjectCategoryQueryOptions.getActive(),
  );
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

  const goToLearn = (sectionId?: number, lessonId?: number) => {
    if (validId === 0) return;
    const params = new URLSearchParams();
    if (sectionId !== undefined) params.set("sectionId", String(sectionId));
    if (lessonId !== undefined) params.set("lessonId", String(lessonId));
    const query = params.toString();
    navigate(`${buildPath(`/courses/${validId}/learn`)}${query ? `?${query}` : ""}`);
  };

  const progress = progressQuery.data ?? null;
  const catalogNames = useMemo(() => {
    const course = courseQuery.data;
    const findName = (items: ReadonlyArray<{ id: number; name: string }> | undefined, id: number | null) =>
      id === null ? null : (items?.find((item) => item.id === id)?.name ?? null);
    return {
      courseTypeName: course ? findName(courseTypesQuery.data, course.courseTypeId) : null,
      tagName: course ? findName(tagsQuery.data, course.tagId) : null,
      subjectCategoryName: course ? findName(subjectCategoriesQuery.data, course.subjectCategoryId) : null,
    };
  }, [courseQuery.data, courseTypesQuery.data, tagsQuery.data, subjectCategoriesQuery.data]);

  // Chủ khóa (creator) được vào học thẳng dù không có bản ghi progress.
  const isOwned =
    courseQuery.data?.enrolledAt != null ||
    progressQuery.data != null ||
    (courseQuery.data != null &&
      currentUserId !== null &&
      courseQuery.data.creatorId === currentUserId);
  // Đề thi duy nhất của khóa (404 = chưa gắn đề). Chỉ gọi khi đã sở hữu.
  const courseExamQuery = useQuery({
    ...examQueryOptions.byCourse(validId),
    enabled: isAuthenticated && validId > 0 && isOwned,
    retry: false,
  });
  // Tổng lượt thi của user cho đề của khóa. Chỉ hiện nút lịch sử khi > 0.
  const courseExamId = courseExamQuery.data?.id ?? 0;
  const attemptCountQuery = useQuery({
    ...examAttemptQueryOptions.count(courseExamId, currentUserId),
    enabled:
      isAuthenticated &&
      validId > 0 &&
      isOwned &&
      courseExamId > 0 &&
      currentUserId !== null,
    retry: false,
  });

  return {
    courseId: validId,
    course: courseQuery.data ?? null,
    isPending: courseQuery.isPending,
    isError: courseQuery.isError,
    error: courseQuery.error,
    isFetching: courseQuery.isFetching,
    refetch: courseQuery.refetch,
    isOwned,
    isOwnershipLoading: courseQuery.isPending,
    progress,
    courseExam: courseExamQuery.data ?? null,
    isCourseExamLoading: courseExamQuery.isLoading,
    attemptTotal: attemptCountQuery.data?.total ?? 0,
    adding,
    buying,
    addToCart,
    buyNow,
    goToLearn,
    ...catalogNames,
  };
};
