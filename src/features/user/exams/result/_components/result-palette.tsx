import type { FC } from "react";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ListChecklistIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import type { ExamResultView } from "../hooks/use-exam-result";
import styles from "../pages/exam-result.module.scss";

interface ResultPaletteProps {
  view: ExamResultView;
  onSelect: (order: number) => void;
}

export const ResultPalette: FC<ResultPaletteProps> = ({
  view,
  onSelect,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examResult,
  });
  const { language } = useLocaleRouter();
  const questions = [...(view.questions ?? [])].sort(
    (a, b) => a.order - b.order,
  );

  if (questions.length === 0) return null;

  const correct = questions.filter((q) => q.isCorrect).length;
  const wrong = questions.filter(
    (q) => !q.isCorrect && q.selectedOptionIds.length > 0,
  ).length;
  const skipped = questions.filter(
    (q) => q.selectedOptionIds.length === 0,
  ).length;

  return (
    <section aria-labelledby="exam-result-overview" className={styles.block}>
      <h2 id="exam-result-overview">
        <ListChecklistIcon aria-hidden focusable={false} />
        {t("overviewTitle")}
      </h2>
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
                className={`${styles.paletteCell} ${state}`}
                aria-label={`${t("overviewTitle")} ${formatNumber(index + 1, language)}`}
                onClick={() => onSelect(index)}
              >
                {formatNumber(index + 1, language)}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
