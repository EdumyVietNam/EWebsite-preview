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
}

export const ExamComments: FC<ExamCommentsProps> = ({ examId }) => {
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

      {isAuthenticated ? (
        <ExamCommentForm
          examId={examId}
          isPending={isCreating}
          onSubmit={(values) =>
            createComment({
              examId,
              content: values.content,
              parentCommentId: null,
            })
          }
        />
      ) : (
        <p className={styles.loginHint}>
          {t("loginToComment")}{" "}
          <Button
            type="link"
            onClick={redirectToLogin}
          >
            {t("loginAction")}
          </Button>
        </p>
      )}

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
        <p className={styles.muted} role="status">
          {t("empty")}
        </p>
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
                onCreate={(content, parentCommentId, onSuccess) =>
                  createComment(
                    { examId, content, parentCommentId },
                    onSuccess,
                  )
                }
                onUpdate={(id, content, onSuccess) =>
                  updateComment(id, { content }, onSuccess)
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
    </section>
  );
};
