import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Empty, Rate, Skeleton } from "antd";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import type { CourseCommentResponse } from "@/entities/viewmodels/course-comment-response";
import { courseCommentQueryOptions } from "@/entities/queries/course-module/course-comment.query";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ChatDotsIcon,
  EditPencil01Icon,
  TrashEmptyIcon,
  User01Icon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import {
  courseCommentRepliesPageSize,
  courseCommentsPageSize,
  useCourseComments,
  type UseCourseCommentsReturn,
} from "../../hooks/use-course-comments";
import styles from "./course-comments.module.scss";

interface CourseCommentsProps {
  courseId: number;
}

interface DraftFormProps {
  idPrefix: string;
  initialValue?: string;
  isPending: boolean;
  placeholder: string;
  submitLabel: string;
  onCancel?: () => void;
  onSubmit: (content: string, setContentError: (message: string) => void) => void;
}

const CommentDraftForm = ({
  idPrefix,
  initialValue = "",
  isPending,
  placeholder,
  submitLabel,
  onCancel,
  onSubmit,
}: DraftFormProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const schema = useMemo(
    () =>
      z.object({
        content: z.string().trim().min(1, t("comments.contentRequired")),
      }),
    [t],
  );
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<{ content: string }>({
    resolver: zodResolver(schema),
    defaultValues: { content: initialValue },
  });
  const errorId = errors.content ? `${idPrefix}-error` : undefined;

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={handleSubmit((values) =>
        onSubmit(values.content.trim(), (message) =>
          setError("content", { type: "server", message }),
        ),
      )}
    >
      <Controller
        control={control}
        name="content"
        render={({ field }) => (
          <AppInput.TextArea
            {...field}
            aria-describedby={errorId}
            aria-invalid={Boolean(errors.content)}
            autoSize={{ minRows: 2, maxRows: 8 }}
            disabled={isPending}
            id={idPrefix}
            placeholder={placeholder}
          />
        )}
      />
      {errors.content && (
        <p className={styles.fieldError} id={errorId} role="alert">
          {errors.content.message}
        </p>
      )}
      <div className={styles.formActions}>
        <Button appearance="primary" disabled={isPending} htmlType="submit" loading={isPending}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button disabled={isPending} onClick={onCancel}>
            {t("comments.cancel")}
          </Button>
        )}
      </div>
    </form>
  );
};

interface CommentNodeProps {
  comment: CourseCommentResponse;
  store: UseCourseCommentsReturn;
}

const CommentNode = ({ comment, store }: CommentNodeProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const isOwner =
    store.currentUserId !== null && comment.userId === store.currentUserId;
  const embeddedReplies = useMemo(
    () => comment.replies ?? [],
    [comment.replies],
  );
  const needsFetch =
    showReplies && (comment.replyCount ?? 0) > embeddedReplies.length;
  const repliesQuery = useQuery({
    ...courseCommentQueryOptions.getReplies({
      id: comment.id,
      paging: {
        pageNumber: PAGINATION_CONFIG.initialPage,
        pageSize: courseCommentRepliesPageSize,
      },
    }),
    enabled: needsFetch,
  });

  const visibleReplies = useMemo(() => {
    const known = new Set(embeddedReplies.map((reply) => reply.id));
    const fetched = needsFetch ? (repliesQuery.data?.records ?? []) : [];
    return [
      ...embeddedReplies,
      ...fetched.filter((reply) => !known.has(reply.id)),
    ];
  }, [embeddedReplies, needsFetch, repliesQuery.data]);

  const authorName =
    comment.userName !== null && comment.userName.trim() !== ""
      ? comment.userName
      : t("comments.unknownUser");

  return (
    <div>
      <div className={styles.itemHeader}>
        <span className={styles.avatar} aria-hidden="true">
          {comment.userAvatar ? (
            <img
              alt=""
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
              src={comment.userAvatar}
            />
          ) : (
            <User01Icon aria-hidden focusable={false} />
          )}
        </span>
        <span className={styles.author}>{authorName}</span>
        <span className={styles.time}>
          {formatDate(comment.createdAt, language, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </span>
        {comment.rating !== null && (
          <span className={styles.rating}>
            <Rate
              aria-label={t("comments.rating")}
              disabled
              value={comment.rating}
            />
            <span>{formatNumber(comment.rating, language)}</span>
          </span>
        )}
      </div>
      {editing ? (
        <div className={styles.nestedForm}>
          <CommentDraftForm
            idPrefix={`comment-edit-${comment.id}`}
            initialValue={comment.content}
            isPending={store.isUpdating}
            placeholder={t("comments.placeholder")}
            submitLabel={t("comments.save")}
            onCancel={() => setEditing(false)}
            onSubmit={(content, setContentError) =>
              store.submitUpdate(comment.id, content, setContentError, () =>
                setEditing(false),
              )
            }
          />
        </div>
      ) : (
        <p className={styles.content}>{comment.content}</p>
      )}
      <div className={styles.actions}>
        <button
          className={styles.actionButton}
          type="button"
          onClick={() => {
            if (!store.isAuthenticated) {
              store.redirectToLogin();
              return;
            }
            setShowReplyForm((visible) => !visible);
          }}
        >
          <ChatDotsIcon aria-hidden focusable={false} /> {t("comments.reply")}
        </button>
        {(comment.replyCount ?? 0) > 0 && (
          <button
            className={styles.actionButton}
            type="button"
            onClick={() => setShowReplies((visible) => !visible)}
          >
            {showReplies
              ? t("comments.hideReplies")
              : t("comments.viewReplies", {
                  count: formatNumber(comment.replyCount ?? 0, language),
                })}
          </button>
        )}
        {isOwner && !editing && (
          <>
            <button
              className={styles.actionButton}
              disabled={store.isUpdating || store.isDeleting}
              type="button"
              onClick={() => setEditing(true)}
            >
              <EditPencil01Icon aria-hidden focusable={false} /> {t("comments.edit")}
            </button>
            <button
              className={`${styles.actionButton} ${styles.danger}`}
              disabled={store.isUpdating || store.isDeleting}
              type="button"
              onClick={() => setConfirmingDelete((value) => !value)}
            >
              <TrashEmptyIcon aria-hidden focusable={false} /> {t("comments.delete")}
            </button>
          </>
        )}
      </div>
      {confirmingDelete && (
        <div className={styles.confirmRow}>
          <span>{t("comments.confirmDelete")}</span>
          <Button
            appearance="primary"
            disabled={store.isDeleting}
            loading={store.isDeleting}
            onClick={() => store.removeComment(comment.id)}
          >
            {t("comments.delete")}
          </Button>
          <Button disabled={store.isDeleting} onClick={() => setConfirmingDelete(false)}>
            {t("comments.cancel")}
          </Button>
        </div>
      )}
      {showReplyForm && (
        <div className={styles.nestedForm}>
          <CommentDraftForm
            idPrefix={`comment-reply-${comment.id}`}
            isPending={store.isReplying}
            placeholder={t("comments.replyPlaceholder")}
            submitLabel={t("comments.submit")}
            onCancel={() => setShowReplyForm(false)}
            onSubmit={(content, setContentError) =>
              store.submitReply(comment.id, content, setContentError, () => {
                setShowReplyForm(false);
                setShowReplies(true);
              })
            }
          />
        </div>
      )}
      {showReplies && visibleReplies.length > 0 && (
        <ul className={styles.replies}>
          {visibleReplies.map((reply) => (
            <li className={styles.replyItem} key={reply.id}>
              <CommentNode comment={reply} store={store} />
            </li>
          ))}
        </ul>
      )}
      {showReplies && needsFetch && repliesQuery.isFetching && (
        <Skeleton active paragraph={{ rows: 1 }} title={false} />
      )}
    </div>
  );
};

export const CourseComments = ({ courseId }: CourseCommentsProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();
  const store = useCourseComments(courseId);
  const {
    control,
    formState: { errors },
  } = store.form;
  const createErrorId = errors.content ? "course-comment-error" : undefined;

  return (
    <section aria-label={t("comments.title")} className={styles.section}>
      <div className={styles.heading}>
        <h2>{t("comments.title")}</h2>
        {!store.isPending && !store.isError && (
          <span className={styles.total}>
            {t("comments.total", {
              count: formatNumber(store.totalRecords, language),
            })}
          </span>
        )}
      </div>

      {!store.isAuthenticated ? (
        <div className={styles.loginPrompt}>
          <p>{t("comments.loginToComment")}</p>
          <Button appearance="primary" onClick={() => store.redirectToLogin()}>
            {t("comments.login")}
          </Button>
        </div>
      ) : (
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            void store.submitCreate(event);
          }}
        >
          <Controller
            control={control}
            name="content"
            render={({ field }) => (
              <AppInput.TextArea
                {...field}
                aria-describedby={createErrorId}
                aria-invalid={Boolean(errors.content)}
                autoSize={{ minRows: 3, maxRows: 8 }}
                disabled={store.isCreating}
                id="course-comment"
                placeholder={t("comments.placeholder")}
              />
            )}
          />
          {errors.content && (
            <p className={styles.fieldError} id={createErrorId} role="alert">
              {errors.content.message}
            </p>
          )}
          <Controller
            control={control}
            name="rating"
            render={({ field }) => (
              <div className={styles.ratingRow}>
                <span id="course-comment-rating-label">
                  {t("comments.rating")}
                </span>
                <Rate
                  allowClear
                  aria-labelledby="course-comment-rating-label"
                  count={5}
                  disabled={store.isCreating}
                  value={field.value ?? 0}
                  onChange={(value) =>
                    field.onChange(value === 0 ? null : value)
                  }
                />
              </div>
            )}
          />
          <div className={styles.formActions}>
            <Button
              appearance="primary"
              disabled={store.isCreating}
              htmlType="submit"
              loading={store.isCreating}
            >
              {t("comments.submit")}
            </Button>
          </div>
        </form>
      )}

      {store.isPending ? (
        <div aria-busy="true" aria-label={t("comments.loading")} className={styles.skeletonList}>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton active key={index} paragraph={{ rows: 2 }} title={false} />
          ))}
        </div>
      ) : store.isError ? (
        <ApiErrorState
          compact
          title={t("comments.error")}
          error={store.error}
          isRetrying={store.isFetching}
          onRetry={() => void store.refetch()}
        />
      ) : store.comments.length === 0 ? (
        <div className={styles.emptyWrap}>
          <Empty description={t("comments.empty")} />
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {store.comments.map((comment) => (
              <li className={styles.item} key={comment.id}>
                <CommentNode comment={comment} store={store} />
              </li>
            ))}
          </ul>
          <AppPagination
            ariaLabel={t("comments.pagination")}
            current={store.page}
            onChange={(value) => store.setPage(value)}
            pageSize={courseCommentsPageSize}
            total={store.totalRecords}
          />
        </>
      )}
    </section>
  );
};
