import { Empty, Skeleton } from "antd";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { AppBreadcrumb } from "@/shared/components/breadcrumb/app-breadcrumb";
import { Button } from "@/shared/components/button/button";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ClockIcon, InfoIcon, PlayIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { HistoryTable } from "../_components/history-table";
import { useExamHistory } from "../hooks/use-exam-history";
import styles from "./exam-history.module.scss";

const ExamHistoryPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examHistory,
  });
  const { buildPath, language, navigate, searchParams } = useLocaleRouter();
  const courseIdParam = Number(searchParams.get("courseId"));
  const courseId =
    Number.isInteger(courseIdParam) && courseIdParam > 0 ? courseIdParam : null;
  const courseSuffix = courseId != null ? `?courseId=${courseId}` : "";
  const {
    examId,
    examTitle,
    attempts,
    total,
    page,
    setPage,
    pageSize,
    isPending,
    isError,
    error,
    isFetching,
    refetch,
  } = useExamHistory();

  if (examId === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.state}>
          <Empty description={t("invalidId")} />
          <Button
            href={buildPath(courseId != null ? `/courses/${courseId}` : "/exams")}
          >
            {t("backToDetail")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <AppBreadcrumb
        ariaLabel={t("title")}
        items={[
          { label: examTitle ?? t("title"), to: buildPath(`/exams/${examId}`) },
          { label: t("title") },
        ]}
      />

      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>{t("title")}</h1>
          <div className={styles.metaRow}>
            <span className={styles.examTitle}>
              {examTitle ?? t("description")}
            </span>
            <span className={styles.countBadge}>
              {t("attemptsCount", { count: formatNumber(total, language) })}
            </span>
          </div>
        </div>
        <Button
          appearance="primary"
          icon={<PlayIcon aria-hidden focusable={false} />}
          onClick={() =>
            navigate(buildPath(`/exams/${examId}/take${courseSuffix}`))
          }
        >
          {t("startExam")}
        </Button>
      </header>

      {isPending ? (
        <div aria-busy="true" aria-label={t("loading")}>
          <Skeleton active paragraph={{ rows: 5 }} title={false} />
        </div>
      ) : isError ? (
        <ApiErrorState
          title={t("error")}
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      ) : attempts.length === 0 ? (
        <div className={styles.state} role="status">
          <span className={styles.emptyIcon}>
            <ClockIcon aria-hidden focusable={false} />
          </span>
          <p>{t("empty")}</p>
          <Button
            appearance="primary"
            onClick={() =>
              navigate(buildPath(`/exams/${examId}/take${courseSuffix}`))
            }
          >
            {t("startExam")}
          </Button>
        </div>
      ) : (
        <>
          {isFetching ? (
            <p className={styles.settling} role="status">
              {t("settling")}
            </p>
          ) : null}
          <div className={styles.noticeBox} role="note">
            <InfoIcon
              aria-hidden
              className={styles.noticeIcon}
              focusable={false}
            />
            <span>{t("cappedNote")}</span>
          </div>
          <HistoryTable
            attempts={attempts}
            onView={(attemptId) =>
              navigate(
                buildPath(
                  `/exams/${examId}/attempts/${attemptId}${courseSuffix}`,
                ),
              )
            }
            onContinue={(attemptId) =>
              navigate(
                buildPath(
                  `/exams/${examId}/take?attemptId=${attemptId}${courseId != null ? `&courseId=${courseId}` : ""}`,
                ),
              )
            }
          />
          <AppPagination
            ariaLabel={t("pagination")}
            current={page}
            onChange={setPage}
            pageSize={pageSize}
            showTotal={() => null}
            total={total}
          />
        </>
      )}
    </div>
  );
};

export default ExamHistoryPage;
