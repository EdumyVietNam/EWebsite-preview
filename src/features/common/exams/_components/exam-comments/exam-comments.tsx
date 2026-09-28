import { Skeleton } from "antd";
import type { FC } from "react";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ChatDotsIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { ExamCommentForm } from "./_components/exam-comment-form";
import { ExamCommentItem } from "./_components/exam-comment-item";
import { useExamComments } from "./hooks/use-exam-comments";
import styles from "./exam-comments.module.scss";

interface ExamCommentsProps {
  examId: number;
  isOwned: boolean;
}

export const ExamComments: FC<ExamCommentsProps> = ({ examId, isOwned }) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examComments,
  });
  const { language } = useLocaleRouter();
  const {
    page,
    setPage,
    pageSize,
    comments,
    total,
    isPending,
    isError,
    error,
    isFetching,
    refetch,
    isAuthenticated,
    currentUserId,
    ownRating,
    isMinePending,
    isCreating,
    isUpdating,
    deletingId,
    createComment,
    updateComment,
    deleteComment,
    redirectToLogin,
  } = useExamComments(examId);

  return (
    <section aria-labelledby="exam-comments-title" className={styles.block}>
      <h2 id="exam-comments-title">
        <ChatDotsIcon aria-hidden focusable={false} />
        {t("title", { count: formatNumber(total, language) })}
      </h2>

      {isPending ? (
        <ul aria-busy="true" aria-label={t("loading")} className={styles.list}>
          {Array.from({ length: 3 }, (_, index) => (
            <li className={styles.commentItem} key={index}>
              <Skeleton active avatar paragraph={{ rows: 2 }} title={false} />
            </li>
          ))}
        </ul>
      ) : isError ? (
        <ApiErrorState
          title={t("error")}
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      ) : comments.length === 0 ? (
        <div className={styles.emptyState} role="status">
          <ChatDotsIcon aria-hidden focusable={false} />
          <p>{t("empty")}</p>
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {comments.map((comment) => (
              <ExamCommentItem
                key={comment.id}
                comment={comment}
                examId={examId}
                depth={0}
                isAuthenticated={isAuthenticated}
                currentUserId={currentUserId}
                isCreating={isCreating}
                isUpdating={isUpdating}
                deletingId={deletingId}
                onCreate={(input, onSuccess) =>
                  createComment(
                    { examId, ...input },
                    onSuccess,
                  )
                }
                onUpdate={(id, input, onSuccess) =>
                  updateComment(id, input, onSuccess)
                }
                onDelete={deleteComment}
                onLogin={redirectToLogin}
              />
            ))}
          </ul>
          <AppPagination
            ariaLabel={t("pagination")}
            current={page}
            onChange={setPage}
            pageSize={pageSize}
            total={total}
          />
        </>
      )}

      {isAuthenticated ? (
        <ExamCommentForm
          examId={examId}
          showRating={isOwned && ownRating === null && !isMinePending}
          isPending={isCreating}
          onSubmit={(values) =>
            createComment({
              examId,
              content: values.content,
              parentCommentId: null,
              rating: values.rating,
            })
          }
        />
      ) : (
        <div className={styles.loginBanner}>
          <p>{t("loginToComment")}</p>
          <Button appearance="outline" size="small" onClick={redirectToLogin}>
            {t("loginAction")}
          </Button>
        </div>
      )}
    </section>
  );
};
