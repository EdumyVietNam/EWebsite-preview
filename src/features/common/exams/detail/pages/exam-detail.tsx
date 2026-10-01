import { Empty, Skeleton } from "antd";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { AppBreadcrumb } from "@/shared/components/breadcrumb/app-breadcrumb";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ExamCard } from "../../_components/exam-card";
import { ExamComments } from "../../_components/exam-comments/exam-comments";
import { ExamDetailHero } from "../_components/exam-detail-hero";
import { ExamDetailSections } from "../_components/exam-detail-sections";
import { ExamDetailSidebar } from "../_components/exam-detail-sidebar";
import { ExamRatingSummary } from "../_components/exam-rating-summary";
import { useExamDetail } from "../hooks/use-exam-detail";
import { useRelatedExams } from "../hooks/use-related-exams";
import styles from "./exam-detail.module.scss";

const ExamDetailPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examDetail,
  });
  const { buildPath } = useLocaleRouter();
  const {
    examId,
    exam,
    isPending,
    isError,
    error,
    isFetching,
    refetch,
    isOwned,
    ownedAt,
    canStartExam,
    isInCart,
    attemptsTotal,
    addingId,
    buyingId,
    adding,
    buying,
    addToCart,
    buyNow,
    startExam,
    viewHistory,
    goToCart,
  } = useExamDetail();
  const relatedQuery = useRelatedExams({
    examId,
    examCategoryId: exam?.examCategoryId ?? null,
    type: exam?.type ?? 1,
  });

  if (examId === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.state}>
          <Empty description={t("invalidId")} />
          <Button href={buildPath("/exams")}>{t("backToList")}</Button>
        </div>
      </div>
    );
  }

  if (isPending) {
    return (
      <div
        aria-busy="true"
        aria-label={t("loading")}
        className={styles.page}
      >
        <Skeleton active paragraph={{ rows: 2 }} title />
        <div className={styles.detail}>
          <div className={styles.main}>
            <Skeleton.Image active className={styles.skeletonCover} />
            <Skeleton active paragraph={{ rows: 4 }} title />
          </div>
          <Skeleton active paragraph={{ rows: 6 }} title />
        </div>
      </div>
    );
  }

  if (isError || exam === null) {
    return (
      <div className={styles.page}>
        <ApiErrorState
          title={t("error")}
          error={error}
          isRetrying={isFetching}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <AppBreadcrumb
        ariaLabel={exam.title}
        items={[
          { label: t("breadcrumbHome"), to: buildPath("/") },
          { label: t("breadcrumbExams"), to: buildPath("/exams") },
          { label: exam.title },
        ]}
      />

      <ExamDetailHero
        exam={exam}
        isOwned={isOwned}
        attemptsTotal={attemptsTotal}
      />

      <div className={styles.detail}>
        <div className={styles.main}>
          <ExamDetailSections exam={exam} />

          <ExamRatingSummary exam={exam} />

          <ExamComments examId={exam.id} isOwned={isOwned} />

          <section aria-labelledby="exam-detail-related" className={styles.block}>
            <h2 id="exam-detail-related">{t("relatedTitle")}</h2>
            {relatedQuery.isPending ? (
              <div aria-busy="true" aria-label={t("loading")} className={styles.relatedGrid}>
                {Array.from({ length: 3 }, (_, index) => (
                  <div className={styles.skeletonCard} key={index}>
                    <Skeleton.Image active />
                    <Skeleton active paragraph={{ rows: 3 }} title />
                  </div>
                ))}
              </div>
            ) : relatedQuery.related.length === 0 ? (
              <p className={styles.muted} role="status">
                {t("emptyRelated")}
              </p>
            ) : (
              <div className={styles.relatedGrid}>
                {relatedQuery.related.map((related) => (
                  <ExamCard
                    key={related.id}
                    adding={addingId === related.id}
                    buying={buyingId === related.id}
                    exam={related}
                    onAddToCart={addToCart}
                    onBuyNow={buyNow}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <ExamDetailSidebar
          exam={exam}
          isOwned={isOwned}
          ownedAt={ownedAt}
          canStartExam={canStartExam}
          isInCart={isInCart}
          attemptsTotal={attemptsTotal}
          adding={adding}
          buying={buying}
          onAddToCart={() => addToCart()}
          onBuyNow={() => buyNow()}
          onStartExam={startExam}
          onViewHistory={viewHistory}
          onGoToCart={goToCart}
        />
      </div>
    </div>
  );
};

export default ExamDetailPage;
