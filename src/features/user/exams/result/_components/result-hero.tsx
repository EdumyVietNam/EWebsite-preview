import type { FC } from "react";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  CheckBigIcon,
  CircleCheckIcon,
  ClockIcon,
  CloseCircleIcon,
  ListChecklistIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { formatCountdown } from "@/features/user/exams/take/hooks/use-exam-timer";
import type { ExamResultView } from "../hooks/use-exam-result";
import styles from "../pages/exam-result.module.scss";

const DONUT_CIRCUMFERENCE = 2 * Math.PI * 54;

interface ResultHeroProps {
  view: ExamResultView;
  courseId?: number | null;
  onRetake: () => void;
  onViewDetail: (() => void) | null;
  onBackToList: () => void;
  onBackToCourse?: (() => void) | null;
}

export const ResultHero: FC<ResultHeroProps> = ({
  view,
  courseId = null,
  onRetake,
  onViewDetail,
  onBackToList,
  onBackToCourse = null,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examResult,
  });
  const { buildPath, language, navigate } = useLocaleRouter();
  const na = t("notAvailable");
  const ratio =
    view.score !== null &&
    view.maxScore !== null &&
    view.maxScore > 0
      ? Math.min(Math.max(view.score / view.maxScore, 0), 1)
      : 0;
  const dashOffset = DONUT_CIRCUMFERENCE * (1 - ratio);
  const isPass = view.passed ?? false;

  return (
    <section aria-labelledby="exam-result-title" className={styles.hero}>
      <svg
        aria-hidden="true"
        className={styles.donut}
        viewBox="0 0 130 130"
      >
        <circle cx="65" cy="65" r="54" className={styles.donutTrack} />
        <circle
          cx="65"
          cy="65"
          r="54"
          className={isPass ? styles.donutFillPass : styles.donutFillFail}
          strokeDasharray={DONUT_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <p className={styles.scoreText}>
        <strong>
          {view.score === null
            ? na
            : formatNumber(view.score, language)}
        </strong>
        <span>
          {t("scoreUnit", {
            score:
              view.score === null
                ? na
                : formatNumber(view.score, language),
            maxScore:
              view.maxScore === null
                ? na
                : formatNumber(view.maxScore, language),
          })}
        </span>
      </p>

      {view.title !== "" && (
        <p className={styles.eyebrow}>{view.title}</p>
      )}
      <h1 id="exam-result-title">
        {t(view.passed === false ? "titleFail" : "titlePass")}
      </h1>
      <p className={styles.heroSub}>
        {t("subtitle", {
          duration:
            view.durationSec === null
              ? t("noDuration")
              : formatCountdown(view.durationSec),
          correct:
            view.totalCorrect === null
              ? na
              : formatNumber(view.totalCorrect, language),
          total:
            view.totalQuestions === null
              ? na
              : formatNumber(view.totalQuestions, language),
        })}
      </p>

      <dl className={styles.statRow}>
        <div className={styles.stat}>
          <span className={styles.statIconTime}>
            <ClockIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dd>
              {view.durationSec === null
                ? na
                : formatCountdown(view.durationSec)}
            </dd>
            <dt>{t("timeTaken")}</dt>
          </div>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIconCorrect}>
            <CircleCheckIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dd>
              {view.totalCorrect === null
                ? na
                : formatNumber(view.totalCorrect, language)}
            </dd>
            <dt>{t("correctCount")}</dt>
          </div>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIconWrong}>
            <CloseCircleIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dd>
              {view.totalWrong === null
                ? na
                : formatNumber(view.totalWrong, language)}
            </dd>
            <dt>{t("wrongCount")}</dt>
          </div>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIconSkipped}>
            <ListChecklistIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dd>
              {view.totalSkipped === null
                ? na
                : formatNumber(view.totalSkipped, language)}
            </dd>
            <dt>{t("skippedCount")}</dt>
          </div>
        </div>
      </dl>

      {view.certificateNumber && (
        <p className={styles.certificate}>
          <CheckBigIcon aria-hidden focusable={false} />
          {t("certificate", { code: view.certificateNumber })}
        </p>
      )}

      <div className={styles.actionRow}>
        <Button appearance="primary" onClick={onRetake}>
          {t("retake")}
        </Button>
        {onViewDetail && (
          <Button appearance="outline" onClick={onViewDetail}>
            {t("viewDetail")}
          </Button>
        )}
        {onBackToCourse != null && courseId != null ? (
          <>
            <Button appearance="outline" onClick={onBackToCourse}>
              {t("backToCourse")}
            </Button>
            {view.certificateNumber && (
              <Button
                appearance="outline"
                onClick={() => navigate(buildPath("/profile/certificates"))}
              >
                {t("viewCertificate")}
              </Button>
            )}
          </>
        ) : (
          <Button appearance="outline" onClick={onBackToList}>
            {t("backToList")}
          </Button>
        )}
      </div>
    </section>
  );
};
