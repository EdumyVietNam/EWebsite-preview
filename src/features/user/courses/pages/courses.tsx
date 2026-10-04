import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { BookOpenIcon } from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { ProfileCollectionLayout } from "@/features/user/_components/collection/profile-collection-layout";
import { ProfileEmptyState } from "@/features/user/_components/feedback/profile-empty-state";
import styles from "./courses.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.compactCollection;

const ProfileCoursesPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileCourses,
  });
  const { language, buildPath, navigate } = useLocaleRouter();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [keyword, setKeyword] = useState("");
  const { data, isPending, isError, isFetching, error, refetch } = useQuery(
    courseQueryOptions.ownCoursesPagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const courses = data?.records ?? [];

  return (
    <ProfileCollectionLayout title={t("title")} description={t("description")}>
      <div className={styles.toolbar}>
        <p>{t("total", { count: formatNumber(data?.totalRecords ?? 0, language) })}</p>
        <AppInput.Search
          allowClear
          aria-label={t("search")}
          className={styles.search}
          onSearch={(value) => {
            setPage(PAGINATION_CONFIG.initialPage);
            setKeyword(value.trim());
          }}
          placeholder={t("search")}
        />
      </div>

      {isPending ? (
        <div aria-busy="true" aria-label={t("loading")} className={styles.grid}>
          {Array.from({ length: 3 }, (_, index) => (
            <div className={styles.card} key={index}>
              <Skeleton.Image active className={styles.skeletonImage} />
              <Skeleton active paragraph={{ rows: 3 }} title />
            </div>
          ))}
        </div>
      ) : isError ? (
        <ApiErrorState title={t("error")} error={error} isRetrying={isFetching} onRetry={() => void refetch()} />
      ) : courses.length === 0 ? (
        <ProfileEmptyState
          kind="courses"
          message={keyword ? t("emptySearch") : t("empty")}
          search={Boolean(keyword)}
        />
      ) : (
        <>
          <div className={styles.grid}>
            {courses.map((course) => {
              const progress = Math.min(100, Math.max(0, course.progress));
              const lessonCount = course.sections?.reduce(
                (total, section) => total + (section.lessons?.length ?? 0),
                0,
              ) ?? 0;

              return (
                <article
                  className={`${styles.card} ${styles.clickableCard}`}
                  key={course.id}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("a")) return;
                    navigate(buildPath(`/courses/${course.id}`));
                  }}
                >
                  <div className={styles.cover}>
                    <BookOpenIcon aria-hidden focusable={false} />
                    {course.thumbnailUrl && (
                      <img
                        alt=""
                        loading="lazy"
                        onError={(event) => { event.currentTarget.hidden = true; }}
                        src={course.thumbnailUrl}
                      />
                    )}
                  </div>
                  <div className={styles.body}>
                    <h2>{course.title}</h2>
                    <p className={styles.meta}>
                      <span>{t("lessons", { count: formatNumber(lessonCount, language) })}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t("exams", { count: formatNumber(course.totalExams, language) })}</span>
                    </p>
                    <p className={styles.enrolled}>
                      {t("enrolledOn", { date: formatDate(course.enrolledAt, language) })}
                    </p>
                    <div
                      aria-label={t("progress", { value: Math.round(progress) })}
                      className={styles.progressTrack}
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span style={{ width: `${progress}%` }} />
                    </div>
                    <span className={styles.progressLabel}>
                      {t("progress", { value: Math.round(progress) })}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
          <AppPagination
            ariaLabel={t("pagination")}
            current={page}
            onChange={setPage}
            pageSize={PAGE_SIZE}
            total={data?.totalRecords ?? 0}
          />
        </>
      )}
    </ProfileCollectionLayout>
  );
};

export default ProfileCoursesPage;
