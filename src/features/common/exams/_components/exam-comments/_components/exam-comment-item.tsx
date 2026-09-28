import { useState, type FC } from "react";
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
import { formatDate } from "@/shared/lib/i18n/formatters";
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
    content: string,
    parentCommentId: number | null,
    onSuccess?: () => void,
  ) => void;
  onUpdate: (id: number, content: string, onSuccess: () => void) => void;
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
            <strong>{displayName}</strong>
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

        {editing ? (
          <ExamCommentForm
            examId={examId}
            commentId={comment.id}
            defaultValue={comment.content}
            isPending={isUpdating}
            onCancel={() => setEditing(false)}
            onSubmit={(values) =>
              onUpdate(comment.id, values.content, () => setEditing(false))
            }
          />
        ) : (
          <p className={styles.commentBody}>{comment.content}</p>
        )}

        {!editing && (
          <div className={styles.commentActions}>
            {isAuthenticated ? (
              <Button
                type="text"
                size="small"
                icon={<ChatDotsIcon aria-hidden focusable={false} />}
                onClick={() => setReplying((current) => !current)}
              >
                {t("reply")}
                {comment.replies.length > 0 &&
                  ` (${comment.replies.length})`}
              </Button>
            ) : (
              <Button type="text" size="small" onClick={onLogin}>
                {t("reply")}
              </Button>
            )}
            {canModerate && (
              <>
                <Button
                  type="text"
                  size="small"
                  icon={<EditPencil01Icon aria-hidden focusable={false} />}
                  onClick={() => setEditing(true)}
                >
                  {t("edit")}
                </Button>
                <Button
                  type="text"
                  size="small"
                  danger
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

        {replying && !editing && (
          isAuthenticated ? (
            <ExamCommentForm
              examId={examId}
              parentCommentId={comment.id}
              placeholder={t("replyPlaceholder")}
              autoFocus
              isPending={isCreating}
              onCancel={() => setReplying(false)}
              onSubmit={(values) =>
                onCreate(values.content, comment.id, () =>
                  setReplying(false),
                )
              }
            />
          ) : (
            <Button appearance="outline" size="small" onClick={onLogin}>
              {t("loginToComment")}
            </Button>
          )
        )}

        {comment.replies.length > 0 && (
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
