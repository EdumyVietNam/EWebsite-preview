import type { FC } from "react";
import type { ExamResultQuestionResponse } from "@/entities/viewmodels/exam-result-question-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-review.module.scss";

interface ReviewPaletteProps {
  questions: ExamResultQuestionResponse[];
  current: number;
  onSelect: (index: number) => void;
  onBackToResult: () => void;
  onGoToList: () => void;
}

export const ReviewPalette: FC<ReviewPaletteProps> = ({
  questions,
  current,
  onSelect,
  onBackToResult,
  onGoToList,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examReview,
  });
  const { language } = useLocaleRouter();
  const correct = questions.filter((q) => q.isCorrect).length;
  const wrong = questions.filter(
    (q) => !q.isCorrect && q.selectedOptionIds.length > 0,
  ).length;
  const skipped = questions.filter(
    (q) => q.selectedOptionIds.length === 0,
  ).length;

  return (
    <aside aria-label={t("resultTitle")} className={styles.palette}>
      <div className={styles.paletteHead}>
        <h2>{t("resultTitle")}</h2>
      </div>

      <ul className={styles.legend}>
        <li>
          <i className={styles.dotCorrect} aria-hidden="true" />
          {t("legendCorrect")} ({formatNumber(correct, language)})
        </li>
        <li>
          <i className={styles.dotWrong} aria-hidden="true" />
          {t("legendWrong")} ({formatNumber(wrong, language)})
        </li>
        <li>
          <i className={styles.dotSkipped} aria-hidden="true" />
          {t("legendSkipped")} ({formatNumber(skipped, language)})
        </li>
      </ul>

      <ol className={styles.paletteGrid}>
        {questions.map((question, index) => {
          const state = question.isCorrect
            ? styles.cellCorrect
            : question.selectedOptionIds.length > 0
              ? styles.cellWrong
              : styles.cellSkipped;
          return (
            <li key={question.questionId}>
              <button
                type="button"
                className={
                  index === current
                    ? `${styles.paletteCell} ${state} ${styles.cellCurrent}`
                    : `${styles.paletteCell} ${state}`
                }
                aria-label={t("questionOf", {
                  current: formatNumber(index + 1, language),
                  total: formatNumber(questions.length, language),
                })}
                aria-current={index === current ? "true" : undefined}
                onClick={() => onSelect(index)}
              >
                {formatNumber(index + 1, language)}
              </button>
            </li>
          );
        })}
      </ol>

      <div className={styles.paletteFooter}>
        <Button
          appearance="primary"
          block
          className={styles.backButton}
          onClick={onBackToResult}
        >
          {t("backToResultAction")}
        </Button>
        <Button appearance="outline" block onClick={onGoToList}>
          {t("goToList")}
        </Button>
      </div>
    </aside>
  );
};
