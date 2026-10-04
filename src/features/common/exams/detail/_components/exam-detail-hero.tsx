import type { FC } from "react";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import { ExamType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ChartLineIcon,
  ClockIcon,
  FileDocumentIcon,
  ListChecklistIcon,
  ShieldCheckIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-detail.module.scss";

const gradientVariant = (exam: ExamResponse) => {
  const seed = exam.examCategoryId ?? exam.id;
  return (Math.abs(seed) % 6) + 1;
};

interface ExamDetailHeroProps {
  exam: ExamResponse;
  isOwned: boolean;
  attemptsTotal: number | null;
}

export const ExamDetailHero: FC<ExamDetailHeroProps> = ({
  exam,
  isOwned,
  attemptsTotal,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examDetail,
  });
  const { language } = useLocaleRouter();
  const isStandalone = exam.type === ExamType.Standalone;

  return (
    <section aria-labelledby="exam-detail-title" className={styles.hero}>
      <div className={`${styles.cover} ${styles[`grad${gradientVariant(exam)}`]}`}>
        {exam.thumbnailUrl ? (
          <>
            <img
              alt={t("thumbnailAlt", { title: exam.title })}
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
              src={exam.thumbnailUrl}
            />
            <div aria-hidden="true" className={styles.coverOverlay} />
          </>
        ) : (
          <FileDocumentIcon
            aria-hidden
            className={styles.coverIcon}
            focusable={false}
          />
        )}
        <div className={styles.coverPills}>
          <span className={styles.pillCategory}>
            {exam.examCategoryName ?? t("categoryFallback")}
          </span>
          <span className={styles.pillType}>
            {isStandalone ? t("typeStandalone") : t("typeCourse")}
          </span>
          {isOwned && <span className={styles.pillOwned}>{t("ownedBadge")}</span>}
        </div>
        <div className={styles.coverText}>
          <h1 id="exam-detail-title">{exam.title}</h1>
        </div>
      </div>

      <dl className={styles.specStrip}>
        <div className={styles.spec}>
          <span className={styles.specIcon}>
            <ClockIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dt>{t("durationLabel")}</dt>
            <dd>
              {t("minutesUnit", {
                count: formatNumber(exam.durationMinutes, language),
              })}
            </dd>
          </div>
        </div>
        <div className={styles.spec}>
          <span className={styles.specIcon}>
            <ListChecklistIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dt>{t("perAttemptLabel")}</dt>
            <dd>
              {t("perAttemptValue", {
                count: formatNumber(exam.questionsPerAttempt, language),
              })}
            </dd>
          </div>
        </div>
        <div className={styles.spec}>
          <span className={styles.specIcon}>
            <ChartLineIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dt>{t("scoreLabel")}</dt>
            <dd>
              {t("scoreValue", {
                count: formatNumber(exam.maxScore, language),
              })}
            </dd>
          </div>
        </div>
        <div className={styles.spec}>
          <span className={styles.specIcon}>
            <ShieldCheckIcon aria-hidden focusable={false} />
          </span>
          <div>
            <dt>{t("attemptsLabel")}</dt>
            <dd>
              {t("attemptsValue", {
                count: formatNumber(attemptsTotal ?? 0, language),
              })}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
};
