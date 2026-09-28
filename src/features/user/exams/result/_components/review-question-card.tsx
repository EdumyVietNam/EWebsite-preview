import type { FC } from "react";
import type { ExamResultQuestionResponse } from "@/entities/viewmodels/exam-result-question-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  CheckBigIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  CloseCircleIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { stripQuestionOrderPrefix } from "@/features/user/exams/utils/exam-question-text";
import styles from "../pages/exam-review.module.scss";

const OPTION_KEYS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;

interface ReviewOption {
  id: number;
  content: string | null;
}

interface ReviewQuestionCardProps {
  question: ExamResultQuestionResponse;
  index: number;
  total: number;
  options: ReadonlyArray<ReviewOption>;
  isFirst: boolean;
  isLast: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export const ReviewQuestionCard: FC<ReviewQuestionCardProps> = ({
  question,
  index,
  total,
  options,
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
  // Options come fully ordered from the paper cache or the exam bank;
  // only when both miss do involved ids render with a fallback label.
  const visibleOptions = options;

  return (
    <section
      aria-labelledby={`review-question-${question.questionId}`}
      className={styles.questionCard}
    >
      <div className={styles.questionHead}>
        <p className={styles.questionNo}>
          {t("questionNo", {
            current: formatNumber(index + 1, language),
          })}{" "}
          <span className={styles.questionTotal}>
            {t("questionTotal", {
              total: formatNumber(total, language),
            })}
          </span>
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
        {stripQuestionOrderPrefix(question.content)}
      </h2>

      <ul className={styles.options} aria-label={t("title")}>
        {visibleOptions.map((option, optionIndex) => {
          const isCorrectOption = question.correctOptionIds.includes(
            option.id,
          );
          const isSelected = question.selectedOptionIds.includes(option.id);
          return (
            <li
              key={option.id}
              className={
                isCorrectOption
                  ? `${styles.option} ${styles.optionCorrect}`
                  : isSelected
                    ? `${styles.option} ${styles.optionWrong}`
                    : isSkipped
                      ? `${styles.option} ${styles.optionSkipped}`
                      : styles.option
              }
            >
              <span aria-hidden="true" className={styles.optionKey}>
                {OPTION_KEYS[optionIndex] ??
                  formatNumber(optionIndex + 1, language)}
              </span>
              <span className={styles.optionText}>
                {option.content ??
                  t("optionFallback", {
                    id: formatNumber(option.id, language),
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
        <Button
          appearance="outline"
          disabled={isFirst}
          icon={<ChevronLeftIcon aria-hidden focusable={false} />}
          onClick={onPrevious}
        >
          {t("previous")}
        </Button>
        <span className={styles.navSpacer} />
        <Button appearance="primary" disabled={isLast} onClick={onNext}>
          {t("next")}
          <ChevronRightIcon aria-hidden focusable={false} />
        </Button>
      </div>
    </section>
  );
};
