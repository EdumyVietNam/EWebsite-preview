import type { FC } from "react";
import type { PaperQuestionResponse } from "@/entities/viewmodels/paper-question-response";
import type { ExamAnswers } from "../hooks/use-exam-answers";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { TimerIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-take.module.scss";

interface ExamPaletteProps {
  questions: PaperQuestionResponse[];
  answers: ExamAnswers;
  marked: readonly number[];
  current: number;
  answeredCount: number;
  submitting: boolean;
  onSelect: (index: number) => void;
  onSubmit: () => void;
}

export const ExamPalette: FC<ExamPaletteProps> = ({
  questions,
  answers,
  marked,
  current,
  answeredCount,
  submitting,
  onSelect,
  onSubmit,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { language } = useLocaleRouter();
  const total = questions.length;
  const percent =
    total === 0 ? 0 : Math.round((answeredCount / total) * 100);

  return (
    <aside aria-label={t("progress")} className={styles.palette}>
      <div className={styles.paletteHead}>
        <h2>{t("progress")}</h2>
        <strong>
          {formatNumber(percent, language)}%
        </strong>
      </div>
      <div
        className={styles.progressBar}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <i style={{ width: `${percent}%` }} />
      </div>

      <ul className={styles.legend}>
        <li>
          <i className={styles.dotAnswered} aria-hidden="true" />
          {t("answered")}
        </li>
        <li>
          <i className={styles.dotCurrent} aria-hidden="true" />
          {t("current")}
        </li>
        <li>
          <i className={styles.dotUnanswered} aria-hidden="true" />
          {t("unanswered")}
        </li>
        <li>
          <i className={styles.dotMarked} aria-hidden="true" />
          {t("marked")}
        </li>
      </ul>

      <ol className={styles.paletteGrid}>
        {questions.map((question, index) => {
          const selected = answers[question.questionId];
          const isAnswered = selected !== undefined && selected !== null;
          const isMarked = marked.includes(question.questionId);
          const className = [
            styles.paletteCell,
            isAnswered ? styles.cellAnswered : "",
            index === current ? styles.cellCurrent : "",
            isMarked ? styles.cellMarked : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <li key={question.questionId}>
              <button
                type="button"
                className={className}
                aria-label={t("questionOf", {
                  current: formatNumber(index + 1, language),
                  total: formatNumber(total, language),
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

      <div className={styles.submitBlock}>
        <Button
          appearance="secondary"
          block
          loading={submitting}
          disabled={submitting}
          onClick={onSubmit}
        >
          {submitting ? t("submitting") : t("submitNow")}
        </Button>
        <p>
          <TimerIcon aria-hidden focusable={false} />
          {t("autoSubmitHint")}
        </p>
      </div>
    </aside>
  );
};
