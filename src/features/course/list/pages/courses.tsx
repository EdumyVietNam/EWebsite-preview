import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Alert, Empty, Pagination, Skeleton } from "antd";
import { Button } from "@/shared/components";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter, useTranslationCustom } from "@/shared/hooks";
import { formatNumber } from "@/shared/lib/i18n";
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
    tags,
    isTagsPending,
    isTagsError,
    subjectCategories,
    isSubjectsPending,
    isSubjectsError,
    courses,
    totalRecords,
    isPending,
    isFetching,
    isError,
    refetch,
    addingId,
    addToCart,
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
      <nav aria-label={t("breadcrumb")} className={styles.breadcrumb}>
        <Link to={buildPath("/")}>{t("breadcrumbHome")}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{t("breadcrumbCurrent")}</span>
      </nav>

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
        <div className={styles.state}>
          <Alert message={t("filtersError")} showIcon type="warning" />
        </div>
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
        <div className={styles.state}>
          <Alert message={t("error")} showIcon type="error" />
          <Button onClick={() => void refetch()}>{t("retry")}</Button>
        </div>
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
                course={course}
                courseTypeName={courseTypeNames.get(course.courseTypeId) ?? null}
                detailHref={buildPath(`/courses/${course.id}`)}
                instructorName={course.instructorName}
                key={course.id}
                onAddToCart={addToCart}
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
          {totalRecords > coursePageSize && (
            <nav aria-label={t("pagination")} className={styles.pagination}>
              <Pagination
                current={page}
                onChange={(next) => setPage(next)}
                pageSize={coursePageSize}
                responsive
                showSizeChanger={false}
                total={totalRecords}
              />
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default CoursesPage;
