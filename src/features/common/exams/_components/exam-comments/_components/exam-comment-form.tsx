import type { FC } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Rate } from "antd";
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
  rating: z.number().min(1).max(5).nullish(),
});

type CommentFormValues = z.infer<typeof commentSchema>;

interface ExamCommentFormProps {
  examId: number;
  parentCommentId?: number | null;
  commentId?: number;
  defaultValue?: string;
  defaultRating?: number | null;
  showRating?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  isPending: boolean;
  onSubmit: (values: CommentFormValues) => void;
  onCancel?: () => void;
}

export const ExamCommentForm: FC<ExamCommentFormProps> = ({
  defaultValue = "",
  defaultRating = null,
  showRating = false,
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
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: defaultValue, rating: defaultRating },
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
      <Controller
        control={control}
        name="content"
        render={({ field }) => (
          <AppInput.TextArea
            {...field}
            id={defaultValue === "" ? "exam-comment-new" : undefined}
            rows={3}
            autoFocus={autoFocus}
            aria-describedby={errorId}
            aria-invalid={Boolean(contentError)}
            placeholder={placeholder ?? t("placeholder")}
          />
        )}
      />
      {contentError && (
        <p className={styles.fieldError} id={errorId} role="alert">
          {t(contentError)}
        </p>
      )}
      {showRating && (
        <div className={styles.ratingRow}>
          <span id="exam-comment-rating-label">{t("ratingLabel")}</span>
          <Controller
            control={control}
            name="rating"
            render={({ field }) => (
              <Rate
                allowClear
                aria-labelledby="exam-comment-rating-label"
                value={field.value ?? 0}
                onChange={(value) => field.onChange(value === 0 ? null : value)}
              />
            )}
          />
        </div>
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
