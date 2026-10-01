import { useState, type FC } from "react";
import { Rate } from "antd";
import type { ExamCommentResponse } from "@/entities/viewmodels/exam-comment-response";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { GeneralStatus } from "@/shared/constants";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ChatDotsIcon,
  EditPencil01Icon,
  TrashFullIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { ExamCommentForm } from "./exam-comment-form";
import styles from "../exam-comments.module.scss";

interface ExamCommentItemProps {
  comment: ExamCommentResponse;
  examId: number;
  depth: number;
  isAuthenticated: boolean;
  currentUserId: string | null;
  isCreating: boolean;
  isUpdating: boolean;
  deletingId: number | null;
  onCreate: (
    input: {
      content: string;
      parentCommentId: number | null;
      rating?: number | null;
    },
    onSuccess?: () => void,
  ) => void;
  onUpdate: (
    id: number,
    input: { content: string; rating?: number | null },
    onSuccess: () => void,
  ) => void;
  onDelete: (id: number) => void;
  onLogin: () => void;
}

const initialsOf = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

export const ExamCommentItem: FC<ExamCommentItemProps> = ({
  comment,
  examId,
  depth,
  isAuthenticated,
  currentUserId,
  isCreating,
  isUpdating,
  deletingId,
  onCreate,
  onUpdate,
  onDelete,
  onLogin,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examComments,
  });
  const { language } = useLocaleRouter();
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  // Backend only allows a single reply level, so only root comments expose
  // the reply affordance; child comments never render a reply button.
  const isRoot = depth === 0;
  const hasReplies =
    comment.replyCount > 0 || comment.replies.length > 0;
  const repliesId = `exam-comment-replies-${comment.id}`;
  const isOwner =
    currentUserId !== null && comment.userId === currentUserId;
  const canModerate =
    isOwner && comment.status !== GeneralStatus.Deleted;
  const displayName = comment.userName ?? t("anonymousName");
  const isEdited =
    comment.updatedAt !== null && comment.updatedAt !== comment.createdAt;

  return (
    <li className={depth > 0 ? styles.replyItem : styles.commentItem}>
      <article aria-label={displayName}>
        <div className={styles.commentHead}>
          {comment.userAvatar ? (
            <img
              alt=""
              className={styles.avatar}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
              src={comment.userAvatar}
            />
          ) : (
            <span aria-hidden="true" className={styles.avatarFallback}>
              {initialsOf(displayName)}
            </span>
          )}
          <div className={styles.commentMeta}>
            <strong className={styles.authorName}>{displayName}</strong>
            <div className={styles.commentSubMeta}>
              {comment.rating !== null && (
                <Rate
                  disabled
                  value={comment.rating}
                  className={styles.commentRating}
                  aria-label={t("ratingValue", {
                    value: formatNumber(comment.rating, language),
                  })}
                />
              )}
              {comment.rating !== null && (
                <span aria-hidden className={styles.dotSeparator}>
                  ·
                </span>
              )}
              <time dateTime={comment.createdAt}>
                {formatDate(comment.createdAt, language, {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
                {isEdited && ` · ${t("edited")}`}
              </time>
            </div>
          </div>
        </div>

        {editing ? (
          <ExamCommentForm
            examId={examId}
            commentId={comment.id}
            defaultValue={comment.content}
            defaultRating={comment.rating}
            showRating={depth === 0}
            isPending={isUpdating}
            onCancel={() => setEditing(false)}
            onSubmit={(values) =>
              onUpdate(
                comment.id,
                { content: values.content, rating: values.rating },
                () => setEditing(false),
              )
            }
          />
        ) : (
          <p className={styles.commentBody}>{comment.content}</p>
        )}

        {!editing && (
          <div className={styles.commentActions}>
            {isRoot &&
              (isAuthenticated ? (
                <Button
                  type="text"
                  size="small"
                  className={styles.actionBtn}
                  icon={<ChatDotsIcon aria-hidden focusable={false} />}
                  onClick={() => setReplying((current) => !current)}
                >
                  {t("reply")}
                </Button>
              ) : (
                <Button
                  type="text"
                  size="small"
                  className={styles.actionBtn}
                  onClick={onLogin}
                >
                  {t("reply")}
                </Button>
              ))}
            {isRoot && hasReplies && (
              <Button
                type="text"
                size="small"
                className={styles.actionBtn}
                aria-expanded={showReplies}
                aria-controls={repliesId}
                onClick={() => setShowReplies((current) => !current)}
              >
                {showReplies
                  ? t("hideReplies")
                  : t("viewReplies", {
                      count: formatNumber(
                        Math.max(comment.replyCount, comment.replies.length),
                        language,
                      ),
                    })}
              </Button>
            )}
            {canModerate && (
              <>
                <Button
                  type="text"
                  size="small"
                  className={styles.actionBtn}
                  icon={<EditPencil01Icon aria-hidden focusable={false} />}
                  onClick={() => setEditing(true)}
                >
                  {t("edit")}
                </Button>
                <Button
                  type="text"
                  size="small"
                  className={`${styles.actionBtn} ${styles.dangerBtn}`}
                  icon={<TrashFullIcon aria-hidden focusable={false} />}
                  loading={deletingId === comment.id}
                  onClick={() => setConfirmingDelete(true)}
                >
                  {t("delete")}
                </Button>
              </>
            )}
          </div>
        )}

        {isRoot && replying && !editing && (
          isAuthenticated ? (
            <ExamCommentForm
              examId={examId}
              parentCommentId={comment.id}
              placeholder={t("replyPlaceholder")}
              autoFocus
              isPending={isCreating}
              onCancel={() => setReplying(false)}
              onSubmit={(values) =>
                onCreate(
                  { content: values.content, parentCommentId: comment.id },
                  () => {
                    setReplying(false);
                    setShowReplies(true);
                  },
                )
              }
            />
          ) : (
            <Button appearance="outline" size="small" onClick={onLogin}>
              {t("loginAction")}
            </Button>
          )
        )}

        {isRoot && comment.replies.length > 0 && (
          <div
            id={repliesId}
            className={`${styles.replyCollapse} ${showReplies ? styles.replyCollapseOpen : ""}`}
            aria-hidden={!showReplies}
          >
            <div className={styles.replyCollapseInner}>
              <ul className={styles.replyList}>
                {comment.replies.map((reply) => (
                  <ExamCommentItem
                    key={reply.id}
                    comment={reply}
                    examId={examId}
                    depth={depth + 1}
                    isAuthenticated={isAuthenticated}
                    currentUserId={currentUserId}
                    isCreating={isCreating}
                    isUpdating={isUpdating}
                    deletingId={deletingId}
                    onCreate={onCreate}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    onLogin={onLogin}
                  />
                ))}
              </ul>
            </div>
          </div>
        )}
      </article>

      <Dialog
        open={confirmingDelete}
        title={t("deleteTitle")}
        okText={t("deleteConfirm")}
        cancelText={t("deleteCancel")}
        okButtonProps={{ danger: true }}
        confirmLoading={deletingId === comment.id}
        onOk={() => {
          onDelete(comment.id);
          setConfirmingDelete(false);
        }}
        onCancel={() => setConfirmingDelete(false)}
      >
        <p>{t("deleteDescription")}</p>
      </Dialog>
    </li>
  );
};
