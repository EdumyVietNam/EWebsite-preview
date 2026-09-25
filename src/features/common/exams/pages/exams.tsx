import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert, Skeleton } from "antd";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { type ExamResponse } from "@/entities/viewmodels/exam-response";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { ExamType } from "@/shared/constants";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ChartLineIcon,
  ClockIcon,
  FileDocumentIcon,
  ListChecklistIcon,
  SearchMagnifyingGlassIcon,
  ShieldCheckIcon,
  StarIcon,
} from "@/shared/icons";
import { formatCurrency, formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "./exams.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.examGrid;

interface ExamPriceProps {
  exam: Pick<ExamResponse, "price" | "promotionPrice">;
  language: Parameters<typeof formatCurrency>[1];
  promotionLabel: (value: number) => string;
  freeLabel: string;
}

const ExamPrice = ({
  exam,
  language,
  promotionLabel,
  freeLabel,
}: ExamPriceProps) => {
  const finalPrice = exam.promotionPrice ?? exam.price;
  const hasPromotion =
    exam.price > 0 &&
    exam.promotionPrice !== null &&
    exam.promotionPrice < exam.price;
  const promotionPercentage = hasPromotion
    ? Math.round(((exam.price - finalPrice) / exam.price) * 100)
    : 0;

  return (
    <div className={styles.priceBlock}>
      <div className={styles.priceRow}>
        <strong>
          {finalPrice === 0 ? freeLabel : formatCurrency(finalPrice, language)}
        </strong>
        {hasPromotion && (
          <span className={styles.promotionBadge}>
            {promotionLabel(promotionPercentage)}
          </span>
        )}
      </div>
      {hasPromotion && <del>{formatCurrency(exam.price, language)}</del>}
    </div>
  );
};

const ExamsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.exams,
  });
  const { language } = useLocaleRouter();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const { data, isPending, isError, refetch } = useQuery(
    examQueryOptions.pagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const exams = data?.records ?? [];

  const submitSearch = () => {
    setPage(PAGINATION_CONFIG.initialPage);
    setKeyword(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput("");
    setKeyword("");
    setPage(PAGINATION_CONFIG.initialPage);
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="exams-title">
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>
              <FileDocumentIcon aria-hidden focusable={false} />
              {t("eyebrow")}
            </span>
            <h1 id="exams-title">{t("title")}</h1>
            <p>{t("description")}</p>
            <div className={styles.heroHighlights}>
              <span>
                <ClockIcon aria-hidden focusable={false} />
                {t("highlights.flexible")}
              </span>
              <span>
                <ListChecklistIcon aria-hidden focusable={false} />
                {t("highlights.structured")}
              </span>
              <span>
                <ShieldCheckIcon aria-hidden focusable={false} />
                {t("highlights.transparent")}
              </span>
            </div>
          </div>

          <div className={styles.heroVisual} aria-hidden="true">
            <div className={styles.previewHeader}>
              <span>
                <FileDocumentIcon focusable={false} />
              </span>
              <div>
                <small>{t("preview.label")}</small>
                <strong>{t("preview.title")}</strong>
              </div>
            </div>
            <div className={styles.previewRows}>
              <div>
                <ClockIcon focusable={false} />
                <span>{t("preview.duration")}</span>
                <i />
              </div>
              <div>
                <ListChecklistIcon focusable={false} />
                <span>{t("preview.questions")}</span>
                <i />
              </div>
              <div>
                <ChartLineIcon focusable={false} />
                <span>{t("preview.scoring")}</span>
                <i />
              </div>
            </div>
            <div className={styles.previewProgress}>
              <span />
            </div>
          </div>
        </div>
      </section>

      <main className={styles.main}>
        <section className={styles.searchPanel} aria-label={t("searchLabel")}>
          <form
            className={styles.searchForm}
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
            role="search"
          >
            <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
            <AppInput
              aria-label={t("searchLabel")}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={t("search")}
              className="!shadow-none"
              type="search"
              value={searchInput}
            />
            {searchInput && (
              <Button
                className={styles.clearInput}
                onClick={clearSearch}
                type="text"
              >
                {t("clearSearch")}
              </Button>
            )}
            <Button
              appearance="primary"
              className={styles.searchButton}
              htmlType="submit"
            >
              {t("searchAction")}
            </Button>
          </form>
        </section>

        <div className={styles.catalogHeader}>
          <div>
            <span className={styles.catalogEyebrow}>{t("catalogEyebrow")}</span>
            <h2>{t("catalogTitle")}</h2>
            <p>{t("catalogDescription")}</p>
          </div>
          <span className={styles.resultCount} aria-live="polite">
            {keyword
              ? t("totalForKeyword", {
                  count: formatNumber(data?.totalRecords ?? 0, language),
                  keyword,
                })
              : t("total", {
                  count: formatNumber(data?.totalRecords ?? 0, language),
                })}
          </span>
        </div>

        {isPending ? (
          <div
            aria-busy="true"
            aria-label={t("loading")}
            className={styles.grid}
          >
            {Array.from({ length: 6 }, (_, index) => (
              <article
                className={`${styles.card} ${styles.skeletonCard}`}
                key={index}
              >
                <Skeleton.Image active className={styles.skeletonImage} />
                <div className={styles.skeletonBody}>
                  <Skeleton active paragraph={{ rows: 4 }} title />
                </div>
              </article>
            ))}
          </div>
        ) : isError ? (
          <div className={styles.state}>
            <Alert message={t("error")} showIcon type="error" />
            <Button appearance="primary" onClick={() => void refetch()}>
              {t("retry")}
            </Button>
          </div>
        ) : exams.length === 0 ? (
          <div className={styles.empty} role="status">
            <span className={styles.emptyIcon}>
              <FileDocumentIcon aria-hidden focusable={false} />
              <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
            </span>
            <h3>{keyword ? t("emptySearch") : t("empty")}</h3>
            <p>
              {keyword ? t("emptySearchDescription") : t("emptyDescription")}
            </p>
            {keyword && (
              <Button appearance="outline" onClick={clearSearch}>
                {t("clearSearch")}
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {exams.map((exam) => {
                const isStandalone = exam.type === ExamType.Standalone;
                const passingPercentage =
                  exam.passingScore !== null && exam.totalPoints > 0
                    ? Math.min(
                        100,
                        Math.max(
                          0,
                          Math.round(
                            (exam.passingScore / exam.totalPoints) * 100,
                          ),
                        ),
                      )
                    : null;

                return (
                  <article className={styles.card} key={exam.id}>
                    <div className={styles.cover}>
                      <FileDocumentIcon aria-hidden focusable={false} />
                      {exam.thumbnailUrl && (
                        <img
                          alt={t("thumbnailAlt", { title: exam.title })}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.hidden = true;
                          }}
                          src={exam.thumbnailUrl}
                        />
                      )}
                      <span
                        className={`${styles.typeBadge} ${
                          isStandalone
                            ? styles.standaloneBadge
                            : styles.courseBadge
                        }`}
                      >
                        {isStandalone ? t("typeStandalone") : t("typeCourse")}
                      </span>
                    </div>

                    <div className={styles.cardBody}>
                      <span className={styles.category}>
                        {exam.examCategoryName || t("categoryFallback")}
                      </span>
                      <h3>{exam.title}</h3>

                      <div className={styles.metrics}>
                        <span>
                          <ClockIcon aria-hidden focusable={false} />
                          {t("durationMinutes", {
                            count: formatNumber(exam.durationMinutes, language),
                          })}
                        </span>
                        <span>
                          <ListChecklistIcon aria-hidden focusable={false} />
                          {t("questionCount", {
                            count: formatNumber(exam.totalQuestions, language),
                          })}
                        </span>
                        <span>
                          <StarIcon aria-hidden focusable={false} />
                          {t("pointCount", {
                            count: formatNumber(exam.totalPoints, language),
                          })}
                        </span>
                      </div>

                      <div className={styles.passingScore}>
                        <div>
                          <span>{t("passingScore")}</span>
                          <strong>
                            {exam.passingScore === null
                              ? t("passingScoreUnavailable")
                              : `${formatNumber(exam.passingScore, language)}/${formatNumber(exam.totalPoints, language)}`}
                          </strong>
                        </div>
                        {passingPercentage !== null && (
                          <span className={styles.scoreTrack}>
                            <span style={{ width: `${passingPercentage}%` }} />
                          </span>
                        )}
                      </div>

                      <footer className={styles.cardFooter}>
                        <div>
                          <small>
                            {isStandalone ? t("priceLabel") : t("accessLabel")}
                          </small>
                          {isStandalone ? (
                            <ExamPrice
                              exam={exam}
                              freeLabel={t("free")}
                              language={language}
                              promotionLabel={(value) =>
                                t("promotion", { value })
                              }
                            />
                          ) : (
                            <strong className={styles.courseAccess}>
                              {t("includedWithCourse")}
                            </strong>
                          )}
                        </div>
                        <span className={styles.assessmentMark}>
                          <ChartLineIcon aria-hidden focusable={false} />
                        </span>
                      </footer>
                    </div>
                  </article>
                );
              })}
            </div>

            <AppPagination
              ariaLabel={t("pagination")}
              current={page}
              onChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 360, behavior: "smooth" });
              }}
              pageSize={PAGE_SIZE}
              total={data?.totalRecords ?? 0}
            />
          </>
        )}
      </main>
    </div>
  );
};

export default ExamsPage;
