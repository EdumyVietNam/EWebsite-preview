import type { FC } from "react";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CloseMDIcon, TimerIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-take.module.scss";

interface ExamTopbarProps {
  title: string;
  totalQuestions: number;
  durationMinutes: number;
  maxScore: number;
  timeLabel: string;
  isWarning: boolean;
  answeredCount: number;
  onExit: () => void;
}

export const ExamTopbar: FC<ExamTopbarProps> = ({
  title,
  totalQuestions,
  durationMinutes,
  maxScore,
  timeLabel,
  isWarning,
  answeredCount,
  onExit,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { language } = useLocaleRouter();

  return (
    <header className={styles.topbar}>
      <div className={styles.topbarInner}>
        <Button
          appearance="outline"
          className={styles.exitButton}
          icon={<CloseMDIcon aria-hidden focusable={false} />}
          onClick={onExit}
        >
          <span className={styles.exitLabel}>{t("exit")}</span>
        </Button>
        <span aria-hidden="true" className={styles.divider} />
        <div className={styles.titleGroup}>
          <strong className={styles.examName}>{title}</strong>
          <small className={styles.examSub}>
            {t("subMeta", {
              questions: formatNumber(totalQuestions, language),
              minutes: formatNumber(durationMinutes, language),
              score: formatNumber(maxScore, language),
            })}
          </small>
        </div>
        <span
          aria-label={t("timeLeft", { time: timeLabel })}
          role="timer"
          className={`${styles.timerBox} ${isWarning ? styles.timerWarn : ""}`}
        >
          <TimerIcon aria-hidden focusable={false} />
          <span className={styles.timerText}>{timeLabel}</span>
        </span>
        <span className={styles.progressMini} aria-hidden="true">
          <i
            style={{
              width: `${totalQuestions === 0 ? 0 : Math.round((answeredCount / totalQuestions) * 100)}%`,
            }}
          />
          <b>
            {formatNumber(answeredCount, language)}/
            {formatNumber(totalQuestions, language)}
          </b>
        </span>
      </div>
    </header>
  );
};
