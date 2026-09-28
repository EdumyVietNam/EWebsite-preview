import type { FC } from "react";
import type { ExamResultQuestionResponse } from "@/entities/viewmodels/exam-result-question-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  CheckBigIcon,
  CircleCheckIcon,
  CloseCircleIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-review.module.scss";

interface ReviewQuestionCardProps {
  question: ExamResultQuestionResponse;
  index: number;
  total: number;
  optionContents: ReadonlyMap<number, string>;
  isFirst: boolean;
  isLast: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export const ReviewQuestionCard: FC<ReviewQuestionCardProps> = ({
  question,
  index,
  total,
  optionContents,
  isFirst,
  isLast,
  onPrevious,
  onNext,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examReview,
  });
  const { language } = useLocaleRouter();
  const isSkipped = question.selectedOptionIds.length === 0;
  const state = question.isCorrect
    ? "correct"
    : isSkipped
      ? "skipped"
      : "wrong";
  // The result VM carries only option ids, so only involved options can be
  // shown; text comes from the paper cached while taking the exam.
  const visibleOptionIds = [
    ...new Set([...question.correctOptionIds, ...question.selectedOptionIds]),
  ].sort((a, b) => a - b);

  return (
    <section
      aria-labelledby={`review-question-${question.questionId}`}
      className={styles.questionCard}
    >
      <div className={styles.questionHead}>
        <p className={styles.questionNo}>
          {t("questionOf", {
            current: formatNumber(index + 1, language),
            total: formatNumber(total, language),
          })}
        </p>
        <span
          className={
            state === "correct"
              ? styles.badgeCorrect
              : state === "wrong"
                ? styles.badgeWrong
                : styles.badgeSkipped
          }
        >
          {state === "correct" ? (
            <CircleCheckIcon aria-hidden focusable={false} />
          ) : state === "wrong" ? (
            <CloseCircleIcon aria-hidden focusable={false} />
          ) : (
            <CheckBigIcon aria-hidden focusable={false} />
          )}
          {t(state)}
        </span>
      </div>

      <h2
        id={`review-question-${question.questionId}`}
        className={styles.questionContent}
      >
        {question.content}
      </h2>

      <ul className={styles.options} aria-label={t("title")}>
        {visibleOptionIds.map((optionId) => {
          const isCorrectOption =
            question.correctOptionIds.includes(optionId);
          const isSelected =
            question.selectedOptionIds.includes(optionId);
          return (
            <li
              key={optionId}
              className={
                isCorrectOption
                  ? `${styles.option} ${styles.optionCorrect}`
                  : isSelected
                    ? `${styles.option} ${styles.optionWrong}`
                    : styles.option
              }
            >
              <span className={styles.optionText}>
                {optionContents.get(optionId) ??
                  t("optionFallback", {
                    id: formatNumber(optionId, language),
                  })}
              </span>
              {isCorrectOption && (
                <span className={styles.tagCorrect}>
                  <CheckBigIcon aria-hidden focusable={false} />
                  {t("correctAnswerTag")}
                </span>
              )}
              {isSelected && !isCorrectOption && (
                <span className={styles.tagWrong}>
                  <CloseCircleIcon aria-hidden focusable={false} />
                  {t("yourChoiceTag")}
                </span>
              )}
              {isSelected && isCorrectOption && (
                <span className={styles.tagChosen}>
                  {t("yourChoiceTag")}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <div className={styles.questionNav}>
        <Button appearance="outline" disabled={isFirst} onClick={onPrevious}>
          {t("previous")}
        </Button>
        <span className={styles.navSpacer} />
        <Button appearance="primary" disabled={isLast} onClick={onNext}>
          {t("next")}
        </Button>
      </div>
    </section>
  );
};
