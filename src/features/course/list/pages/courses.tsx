import { useEffect, useRef } from "react";
import { Empty, Skeleton } from "antd";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { CourseCard } from "../_components/course-card";
import { CourseFilterBar } from "../_components/course-filter-bar";
import { coursePageSize, useCourses } from "../hooks/use-courses";
import styles from "./courses.module.scss";

const CoursesPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath, language } = useLocaleRouter();
  const {
    page,
    setPage,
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
    courseTypes,
    isTypesPending,
    isTypesError,
    typesError,
    isTypesFetching,
    refetchTypes,
    tags,
    isTagsPending,
    isTagsError,
    tagsError,
    isTagsFetching,
    refetchTags,
    subjectCategories,
    isSubjectsPending,
    isSubjectsError,
    subjectsError,
    isSubjectsFetching,
    refetchSubjects,
    courses,
    totalRecords,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
    addingId,
    addToCart,
    buyingId,
    buyNow,
  } = useCourses();
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [page]);

  const courseTypeNames = new Map(
    courseTypes.map((type) => [type.id, type.name]),
  );
  const tagNames = new Map(tags.map((tag) => [tag.id, tag.name]));
  const subjectNames = new Map(
    subjectCategories.map((subject) => [subject.id, subject.name]),
  );
  const hasActiveFilters =
    keyword.trim().length > 0 ||
    courseTypeId !== null ||
    tagId !== null ||
    subjectCategoryId !== null ||
    minPrice !== null ||
    maxPrice !== null ||
    sort !== "newest";
  const filtersLoading = isTypesPending || isTagsPending || isSubjectsPending;
  const filtersError = isTypesError || isTagsError || isSubjectsError;
  const from = totalRecords === 0 ? 0 : (page - 1) * coursePageSize + 1;
  const to = Math.min(page * coursePageSize, totalRecords);

  return (
    <div className={styles.page} ref={topRef}>
      <header className={styles.header}>
        <div>
          <h1>{t("title")}</h1>
          <p>{t("description")}</p>
        </div>
        <dl className={styles.stats}>
          <div>
            <dt>{t("stats.courses")}</dt>
            <dd>
              {isPending
                ? "…"
                : formatNumber(totalRecords, language)}
            </dd>
          </div>
          <div>
            <dt>{t("stats.categories")}</dt>
            <dd>
              {filtersLoading
                ? "…"
                : formatNumber(courseTypes.length, language)}
            </dd>
          </div>
        </dl>
      </header>

      <CourseFilterBar
        activeCourseTypeId={courseTypeId}
        activeSubjectCategoryId={subjectCategoryId}
        activeTagId={tagId}
        courseTypes={courseTypes}
        draftKeyword={draftKeyword}
        filtersLoading={filtersLoading}
        hasActiveFilters={hasActiveFilters}
        keyword={keyword}
        onClearKeyword={clearKeyword}
        onDraftKeywordChange={setDraftKeyword}
        onReset={resetFilters}
        onSearch={search}
        onSelectCourseType={selectCourseType}
        onSelectPricePreset={selectPricePreset}
        onSelectSubjectCategory={selectSubjectCategory}
        onSelectTag={selectTag}
        onSortChange={changeSort}
        pricePreset={pricePreset}
        sort={sort}
        subjectCategories={subjectCategories}
        tags={tags}
      />

      {filtersError && (
        <ApiErrorState
          compact
          title={t("filtersError")}
          error={typesError ?? tagsError ?? subjectsError}
          isRetrying={isTypesFetching || isTagsFetching || isSubjectsFetching}
          onRetry={() => {
            if (isTypesError) void refetchTypes();
            if (isTagsError) void refetchTags();
            if (isSubjectsError) void refetchSubjects();
          }}
        />
      )}

      {!isPending && !isError && (
        <p aria-live="polite" className={styles.resultCount}>
          {t("showing", {
            from: formatNumber(from, language),
            to: formatNumber(to, language),
            total: formatNumber(totalRecords, language),
          })}
        </p>
      )}

      {isPending ? (
        <div
          aria-busy="true"
          aria-label={t("loading")}
          className={styles.grid}
        >
          {Array.from({ length: coursePageSize }, (_, index) => (
            <div className={styles.skeletonCard} key={index}>
              <Skeleton.Image active className={styles.skeletonImage} />
              <Skeleton active paragraph={{ rows: 3 }} title />
            </div>
          ))}
        </div>
      ) : isError ? (
        <ApiErrorState title={t("error")} error={error} isRetrying={isFetching} onRetry={() => void refetch()} />
      ) : courses.length === 0 ? (
        <div className={styles.state}>
          <Empty description={hasActiveFilters ? t("emptySearch") : t("empty")} />
          {hasActiveFilters && (
            <Button onClick={resetFilters}>{t("resetFilters")}</Button>
          )}
        </div>
      ) : (
        <>
          <div aria-busy={isFetching} className={styles.grid}>
            {courses.map((course) => (
              <CourseCard
                adding={addingId === course.id}
                buying={buyingId === course.id}
                course={course}
                courseTypeName={courseTypeNames.get(course.courseTypeId) ?? null}
                detailHref={buildPath(`/courses/${course.id}`)}
                instructorName={course.instructorName}
                key={course.id}
                onAddToCart={addToCart}
                onBuyNow={buyNow}
                subjectCategoryName={
                  course.subjectCategoryId === null
                    ? null
                    : (subjectNames.get(course.subjectCategoryId) ?? null)
                }
                tagName={
                  course.tagId === null
                    ? null
                    : (tagNames.get(course.tagId) ?? null)
                }
              />
            ))}
          </div>
          <AppPagination
            ariaLabel={t("pagination")}
            current={page}
            onChange={setPage}
            pageSize={coursePageSize}
            total={totalRecords}
          />
        </>
      )}
    </div>
  );
};

export default CoursesPage;
