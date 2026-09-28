import { useState, type MouseEvent as ReactMouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { Link } from "react-router-dom";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { FileDocumentIcon } from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { ProfileCollectionLayout } from "@/features/user/_components/collection/profile-collection-layout";
import { ProfileEmptyState } from "@/features/user/_components/feedback/profile-empty-state";
import styles from "./exams.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.compactCollection;

const ProfileExamsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileExams,
  });
  const { language, buildPath, navigate } = useLocaleRouter();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [keyword, setKeyword] = useState("");
  const { data, isPending, isError, isFetching, error, refetch } = useQuery(
    examQueryOptions.ownExamsPagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const exams = data?.records ?? [];

  const handleCardClick =
    (examId: number) => (event: ReactMouseEvent<HTMLElement>) => {
      if ((event.target as HTMLElement).closest("button,a")) return;
      navigate(buildPath(`/exams/${examId}`));
    };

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
        <div aria-busy="true" aria-label={t("loading")} className={styles.list}>
          {Array.from({ length: 3 }, (_, index) => (
            <div className={styles.card} key={index}>
              <Skeleton.Image active className={styles.skeletonImage} />
              <div className={styles.body}>
                <Skeleton active paragraph={{ rows: 2 }} title />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <ApiErrorState title={t("error")} error={error} isRetrying={isFetching} onRetry={() => void refetch()} />
      ) : exams.length === 0 ? (
        <ProfileEmptyState
          kind="exams"
          message={keyword ? t("emptySearch") : t("empty")}
          search={Boolean(keyword)}
        />
      ) : (
        <>
          <div className={styles.list}>
            {exams.map((exam) => (
              <article
                className={`${styles.card} ${styles.clickable}`}
                key={exam.id}
                onClick={handleCardClick(exam.id)}
              >
                <div className={styles.cover}>
                  <FileDocumentIcon aria-hidden focusable={false} />
                  {exam.thumbnailUrl && (
                    <img
                      alt=""
                      loading="lazy"
                      onError={(event) => { event.currentTarget.hidden = true; }}
                      src={exam.thumbnailUrl}
                    />
                  )}
                </div>
                <div className={styles.body}>
                  {exam.examCategoryName && <span className={styles.category}>{exam.examCategoryName}</span>}
                  <h2>
                    <Link
                      className={styles.titleLink}
                      to={buildPath(`/exams/${exam.id}`)}
                    >
                      {exam.title}
                    </Link>
                  </h2>
                  <p className={styles.meta}>
                    <span>{t("duration", { count: formatNumber(exam.durationMinutes, language) })}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t("questions", { count: formatNumber(exam.totalQuestions, language) })}</span>
                  </p>
                  <p className={styles.enrolled}>
                    {t("enrolledOn", { date: formatDate(exam.enrolledAt, language) })}
                  </p>
                </div>
                <div className={styles.action}>
                  {exam.status === GeneralStatus.Active &&
                    exam.businessStatus === BusinessStatus.Published ? (
                      <Button
                        appearance="primary"
                        className={styles.takeExamBtn}
                        onClick={(event) => {
                          event.stopPropagation();
                          navigate(buildPath(`/exams/${exam.id}/take`));
                        }}
                      >
                        {t("takeExam")}
                      </Button>
                    ) : (
                      <span className={styles.unavailableBadge}>{t("examUnavailable")}</span>
                    )}
                </div>
              </article>
            ))}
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

export default ProfileExamsPage;
