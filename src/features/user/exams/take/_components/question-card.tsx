import type { FC } from "react";
import type { PaperQuestionResponse } from "@/entities/viewmodels/paper-question-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FlagIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { stripQuestionOrderPrefix } from "@/features/user/exams/utils/exam-question-text";
import styles from "../pages/exam-take.module.scss";

const OPTION_KEYS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;

interface QuestionCardProps {
  question: PaperQuestionResponse;
  order: number;
  total: number;
  averagePoint: string;
  selectedOptionId: number | null;
  isMarked: boolean;
  isFirst: boolean;
  isLast: boolean;
  onSelect: (optionId: number) => void;
  onToggleMark: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export const QuestionCard: FC<QuestionCardProps> = ({
  question,
  order,
  total,
  averagePoint,
  selectedOptionId,
  isMarked,
  isFirst,
  isLast,
  onSelect,
  onToggleMark,
  onPrevious,
  onNext,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { language } = useLocaleRouter();

  return (
    <section aria-labelledby={`take-question-${question.questionId}`} className={styles.questionCard}>
      <div className={styles.questionHead}>
        <p className={styles.questionNo}>
          {t("questionOf", {
            current: formatNumber(order + 1, language),
            total: formatNumber(total, language),
          })}
        </p>
        <span className={styles.pointPill}>{averagePoint}</span>
        <Button
          appearance="outline"
          size="small"
          className={isMarked ? styles.markedButton : undefined}
          icon={<FlagIcon aria-hidden focusable={false} />}
          aria-pressed={isMarked}
          onClick={onToggleMark}
        >
          {isMarked ? t("unmark") : t("mark")}
        </Button>
      </div>

      <h2
        id={`take-question-${question.questionId}`}
        className={styles.questionContent}
      >
        {stripQuestionOrderPrefix(question.content)}
      </h2>

      <div
        className={styles.options}
        role="radiogroup"
        aria-label={t("questionOf", {
          current: formatNumber(order + 1, language),
          total: formatNumber(total, language),
        })}
      >
        {question.options.map((option, index) => {
          const isSelected = selectedOptionId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={
                isSelected
                  ? `${styles.option} ${styles.optionSelected}`
                  : styles.option
              }
              onClick={() => onSelect(option.id)}
            >
              <span aria-hidden="true" className={styles.optionKey}>
                {OPTION_KEYS[index] ?? formatNumber(index + 1, language)}
              </span>
              <span className={styles.optionText}>{option.content}</span>
            </button>
          );
        })}
      </div>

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
