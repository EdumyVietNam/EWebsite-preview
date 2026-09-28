import type { FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AppInput } from "@/shared/components/input/app-input";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import styles from "../exam-comments.module.scss";

const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "contentRequired")
    .max(2000, "contentTooLong"),
});

type CommentFormValues = z.infer<typeof commentSchema>;

interface ExamCommentFormProps {
  examId: number;
  parentCommentId?: number | null;
  commentId?: number;
  defaultValue?: string;
  placeholder?: string;
  autoFocus?: boolean;
  isPending: boolean;
  onSubmit: (values: CommentFormValues) => void;
  onCancel?: () => void;
}

export const ExamCommentForm: FC<ExamCommentFormProps> = ({
  defaultValue = "",
  placeholder,
  autoFocus = false,
  isPending,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examComments,
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: defaultValue },
  });
  const contentError = errors.content?.message as
    | "contentRequired"
    | "contentTooLong"
    | undefined;
  const errorId = contentError ? "exam-comment-error" : undefined;

  return (
    <form
      noValidate
      className={styles.form}
      onSubmit={handleSubmit((values) => {
        onSubmit(values);
        if (defaultValue === "") reset();
      })}
    >
      <AppInput.TextArea
        {...register("content")}
        id={defaultValue === "" ? "exam-comment-new" : undefined}
        rows={3}
        autoFocus={autoFocus}
        aria-describedby={errorId}
        aria-invalid={Boolean(contentError)}
        placeholder={placeholder ?? t("placeholder")}
      />
      {contentError && (
        <p className={styles.fieldError} id={errorId} role="alert">
          {t(contentError)}
        </p>
      )}
      <div className={styles.formActions}>
        {onCancel && (
          <Button disabled={isPending} onClick={onCancel}>
            {t("cancel")}
          </Button>
        )}
        <Button
          appearance="primary"
          htmlType="submit"
          loading={isPending}
          disabled={isPending}
        >
          {isPending ? t("submitting") : t("submit")}
        </Button>
      </div>
    </form>
  );
};
