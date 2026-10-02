import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { useLocation } from "react-router-dom";
import {
  examMutationOptions,
  examQueryOptions,
} from "@/entities/queries/course-module/exam.query";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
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
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";
import { ExamCard } from "../_components/exam-card";
import styles from "./exams.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.examGrid;

const ExamsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.exams,
  });
  const { language, buildPath, navigate } = useLocaleRouter();
  const location = useLocation();
  const queryClient = useQueryClient();
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [addingId, setAddingId] = useState<number | null>(null);
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const { data, isPending, isError, isFetching, error, refetch } = useQuery(
    examQueryOptions.pagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const exams = data?.records ?? [];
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

  const addToCart = (examId: number) => {
    if (sessionStatus !== "authenticated") {
      redirectToLogin();
      return;
    }
    if (addingId !== null || buyingId !== null) return;
    setAddingId(examId);
    addToCartMutation.mutate(examId, {
      onSuccess: () => toast.success(t("addedToCart")),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () =>
        setAddingId((current) => (current === examId ? null : current)),
    });
  };

  const buyNow = (examId: number) => {
    if (sessionStatus !== "authenticated") {
      redirectToLogin();
      return;
    }
    if (addingId !== null || buyingId !== null) return;
    setBuyingId(examId);
    buyNowMutation.mutate(examId, {
      onSuccess: () =>
        navigate(
          `${buildPath("/cart")}?focus=${encodeURIComponent(`exam:${examId}`)}`,
        ),
      onError: (error) => toast.error(getApiError(error).message),
      onSettled: () =>
        setBuyingId((current) => (current === examId ? null : current)),
    });
  };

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
            {Array.from({ length: PAGE_SIZE }, (_, index) => (
              <div className={styles.skeletonCard} key={index}>
                <Skeleton.Image active className={styles.skeletonImage} />
                <div className={styles.skeletonBody}>
                  <Skeleton active paragraph={{ rows: 4 }} title />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <ApiErrorState title={t("error")} error={error} isRetrying={isFetching} onRetry={() => void refetch()} />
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
              {exams.map((exam) => (
                <ExamCard
                  adding={addingId === exam.id}
                  buying={buyingId === exam.id}
                  exam={exam}
                  key={exam.id}
                  onAddToCart={addToCart}
                  onBuyNow={buyNow}
                />
              ))}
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
