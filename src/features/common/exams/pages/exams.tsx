import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert, Input, Pagination, Skeleton } from "antd";
import { courseQueryOptions } from "@/entities";
import { Button } from "@/shared/components";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter, useTranslationCustom } from "@/shared/hooks";
import { BookOpenIcon, FileDocumentIcon } from "@/shared/icons";
import { formatCurrency, formatNumber } from "@/shared/lib/i18n";
import styles from "./exams.module.scss";

const pageSize = 9;

interface CoursePrice {
  price: number;
  promotionPrice: number | null;
}

const ExamsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.exams,
  });
  const { language } = useLocaleRouter();
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const { data, isPending, isError, refetch } = useQuery(
    courseQueryOptions.pagination({
      pageNumber: page,
      pageSize,
      keyword: keyword || null,
      courseTypeId: null,
      tagId: null,
      subjectCategoryId: null,
    }),
  );
  const courses = data?.records ?? [];

  const renderPrice = (course: CoursePrice) => {
    const finalPrice = course.promotionPrice ?? course.price;
    const hasPromotion =
      course.promotionPrice !== null && course.promotionPrice < course.price;

    return (
      <div className={styles.price}>
        <span className={styles.finalPrice}>
          {formatCurrency(finalPrice, language)}
        </span>
        {hasPromotion && (
          <span className={styles.originalPrice}>
            {formatCurrency(course.price, language)}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="exams-title">
        <div className={styles.heroInner}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <h1 id="exams-title">{t("title")}</h1>
          <p>{t("description")}</p>
        </div>
      </section>

      <div className={styles.inner}>
        <div className={styles.toolbar}>
          <p>
            {t("total", { count: formatNumber(data?.totalRecords ?? 0, language) })}
          </p>
          <Input.Search
            allowClear
            aria-label={t("search")}
            className={styles.search}
            onSearch={(value) => {
              setPage(1);
              setKeyword(value.trim());
            }}
            placeholder={t("search")}
          />
        </div>

        {isPending ? (
          <div aria-busy="true" aria-label={t("loading")} className={styles.grid}>
            {Array.from({ length: 6 }, (_, index) => (
              <div className={styles.card} key={index}>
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
          <div className={styles.empty} role="status">
            <FileDocumentIcon aria-hidden focusable={false} />
            <h3>{keyword ? t("emptySearch") : t("empty")}</h3>
            {keyword && (
              <button
                className={styles.clearSearch}
                onClick={() => {
                  setKeyword("");
                  setPage(1);
                }}
                type="button"
              >
                {t("clearSearch")}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {courses.map((course) => {
                const lessonCount = course.sections.reduce(
                  (total, section) => total + (section.lessons?.length ?? 0),
                  0,
                );

                return (
                  <article className={styles.card} key={course.id}>
                    <div className={styles.cover}>
                      <BookOpenIcon aria-hidden focusable={false} />
                      {course.thumbnailUrl && (
                        <img
                          alt=""
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.hidden = true;
                          }}
                          src={course.thumbnailUrl}
                        />
                      )}
                    </div>
                    <div className={styles.body}>
                      <h2>{course.title}</h2>
                      <div className={styles.meta}>
                        <span>
                          {t("lessons", { count: formatNumber(lessonCount, language) })}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t("exams", { count: formatNumber(course.totalExams, language) })}
                        </span>
                      </div>
                      {renderPrice(course)}
                    </div>
                  </article>
                );
              })}
            </div>

            {data && data.totalRecords > pageSize && (
              <nav aria-label={t("pagination")} className={styles.pagination}>
                <Pagination
                  current={page}
                  onChange={setPage}
                  pageSize={pageSize}
                  responsive
                  showSizeChanger={false}
                  total={data.totalRecords}
                />
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ExamsPage;
