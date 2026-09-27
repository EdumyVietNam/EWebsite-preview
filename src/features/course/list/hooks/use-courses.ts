import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import { catSubjectCategoryQueryOptions } from "@/entities/queries/system-module/cat-subject-category.query";
import { catTagQueryOptions } from "@/entities/queries/system-module/cat-tag.query";
import { courseMutationOptions, courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { getApiError } from "@/shared/api/api-error";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";

export type CourseSortKey = "newest" | "oldest" | "priceAsc" | "priceDesc";

export type CoursePricePreset =
  | "all"
  | "lt500"
  | "from500To1m"
  | "from1mTo2m"
  | "from2mTo3m"
  | "gt3m";

export const coursePageSize = PAGINATION_CONFIG.pageSize.courseGrid;

const pricePresetRange: Record<
  Exclude<CoursePricePreset, "all">,
  { minPrice: number; maxPrice: number | null }
> = {
  lt500: { minPrice: 0, maxPrice: 500000 },
  from500To1m: { minPrice: 500000, maxPrice: 1000000 },
  from1mTo2m: { minPrice: 1000000, maxPrice: 2000000 },
  from2mTo3m: { minPrice: 2000000, maxPrice: 3000000 },
  gt3m: { minPrice: 3000000, maxPrice: null },
};

export const resolvePricePreset = (
  minPrice: number | null,
  maxPrice: number | null,
): CoursePricePreset => {
  if (minPrice === null && maxPrice === null) return "all";
  const match = (Object.keys(pricePresetRange) as CoursePricePreset[]).find(
    (key) =>
      key !== "all" &&
      pricePresetRange[key].minPrice === (minPrice ?? 0) &&
      pricePresetRange[key].maxPrice === maxPrice,
  );
  return match ?? "all";
};

const sortRequest: Record<
  CourseSortKey,
  { sortBy: string | null; isDescending: boolean | null }
> = {
  newest: { sortBy: "createdAt", isDescending: true },
  oldest: { sortBy: "createdAt", isDescending: false },
  priceAsc: { sortBy: "price", isDescending: false },
  priceDesc: { sortBy: "price", isDescending: true },
};

export const useCourses = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath, navigate } = useLocaleRouter();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [keyword, setKeyword] = useState("");
  const [courseTypeId, setCourseTypeId] = useState<number | null>(null);
  const [tagId, setTagId] = useState<number | null>(null);
  const [subjectCategoryId, setSubjectCategoryId] = useState<number | null>(null);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState<CourseSortKey>("newest");
  const [addingId, setAddingId] = useState<number | null>(null);
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const [draftKeyword, setDraftKeyword] = useState("");

  const courseTypesQuery = useQuery(catCourseTypeQueryOptions.getActive());
  const tagsQuery = useQuery(catTagQueryOptions.getActive());
  const subjectCategoriesQuery = useQuery(
    catSubjectCategoryQueryOptions.getActive(),
  );
  const coursesQuery = useQuery({
    ...courseQueryOptions.pagination({
      pageNumber: page,
      pageSize: coursePageSize,
      keyword: keyword || null,
      courseTypeId,
      tagId,
      subjectCategoryId,
      minPrice,
      maxPrice,
      ...sortRequest[sort],
    }),
    placeholderData: keepPreviousData,
  });
  const addToCartMutation = useMutation(
    courseMutationOptions.addToCart(queryClient),
  );
  const buyNowMutation = useMutation(
    courseMutationOptions.addToCart(queryClient),
  );

  const search = (value: string = draftKeyword) => {
    setPage(PAGINATION_CONFIG.initialPage);
    setKeyword(value.trim());
  };

  const clearKeyword = () => {
    setPage(PAGINATION_CONFIG.initialPage);
    setKeyword("");
    setDraftKeyword("");
  };

  const selectCourseType = (id: number | null) => {
    setPage(PAGINATION_CONFIG.initialPage);
    setCourseTypeId(id);
  };

  const selectTag = (id: number | null) => {
    setPage(PAGINATION_CONFIG.initialPage);
    setTagId(id);
  };

  const selectSubjectCategory = (id: number | null) => {
    setPage(PAGINATION_CONFIG.initialPage);
    setSubjectCategoryId(id);
  };

  const pricePreset = resolvePricePreset(minPrice, maxPrice);

  const selectPricePreset = (preset: CoursePricePreset) => {
    setPage(PAGINATION_CONFIG.initialPage);
    if (preset === "all") {
      setMinPrice(null);
      setMaxPrice(null);
      return;
    }
    setMinPrice(pricePresetRange[preset].minPrice);
    setMaxPrice(pricePresetRange[preset].maxPrice);
  };

  const changeSort = (value: CourseSortKey) => {
    setPage(PAGINATION_CONFIG.initialPage);
    setSort(value);
  };

  const changePage = (next: number) => {
    setPage(next);
  };

  const resetFilters = () => {
    setPage(PAGINATION_CONFIG.initialPage);
    setKeyword("");
    setDraftKeyword("");
    setCourseTypeId(null);
    setTagId(null);
    setSubjectCategoryId(null);
    setMinPrice(null);
    setMaxPrice(null);
    setSort("newest");
  };

  const addToCart = (courseId: number) => {
    if (sessionStatus !== "authenticated") {
      const returnUrl = `${location.pathname}${location.search}`;
      navigate(
        `${buildPath("/login")}?returnUrl=${encodeURIComponent(returnUrl)}`,
      );
      return;
    }
    if (addingId !== null || buyingId !== null) return;
    setAddingId(courseId);
    addToCartMutation.mutate(courseId, {
      onSuccess: () => toast.success(t("addedToCart")),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () =>
        setAddingId((current) => (current === courseId ? null : current)),
    });
  };

  const buyNow = (courseId: number) => {
    if (sessionStatus !== "authenticated") {
      const returnUrl = `${location.pathname}${location.search}`;
      navigate(
        `${buildPath("/login")}?returnUrl=${encodeURIComponent(returnUrl)}`,
      );
      return;
    }
    if (addingId !== null || buyingId !== null) return;
    setBuyingId(courseId);
    buyNowMutation.mutate(courseId, {
      onSuccess: () =>
        navigate(
          `${buildPath("/cart")}?focus=${encodeURIComponent(`course:${courseId}`)}`,
        ),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () =>
        setBuyingId((current) => (current === courseId ? null : current)),
    });
  };

  return {
    page,
    setPage: changePage,
    keyword,
    draftKeyword,
    setDraftKeyword,
    search,
    clearKeyword,
    courseTypeId,
    selectCourseType,
    tagId,
    selectTag,
    subjectCategoryId,
    selectSubjectCategory,
    minPrice,
    maxPrice,
    pricePreset,
    selectPricePreset,
    sort,
    changeSort,
    resetFilters,
    courseTypes: courseTypesQuery.data ?? [],
    isTypesPending: courseTypesQuery.isPending,
    isTypesError: courseTypesQuery.isError,
    typesError: courseTypesQuery.error,
    isTypesFetching: courseTypesQuery.isFetching,
    refetchTypes: courseTypesQuery.refetch,
    tags: tagsQuery.data ?? [],
    isTagsPending: tagsQuery.isPending,
    isTagsError: tagsQuery.isError,
    tagsError: tagsQuery.error,
    isTagsFetching: tagsQuery.isFetching,
    refetchTags: tagsQuery.refetch,
    subjectCategories: subjectCategoriesQuery.data ?? [],
    isSubjectsPending: subjectCategoriesQuery.isPending,
    isSubjectsError: subjectCategoriesQuery.isError,
    subjectsError: subjectCategoriesQuery.error,
    isSubjectsFetching: subjectCategoriesQuery.isFetching,
    refetchSubjects: subjectCategoriesQuery.refetch,
    courses: coursesQuery.data?.records ?? [],
    totalRecords: coursesQuery.data?.totalRecords ?? 0,
    isPending: coursesQuery.isPending,
    isFetching: coursesQuery.isFetching,
    isError: coursesQuery.isError,
    error: coursesQuery.error,
    refetch: coursesQuery.refetch,
    addingId,
    addToCart,
    buyingId,
    buyNow,
  };
};
