import type { FC } from "react";
import { Rate } from "antd";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { StarIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-detail.module.scss";

interface ExamRatingSummaryProps {
  exam: ExamResponse;
}

const STARS = [5, 4, 3, 2, 1] as const;

export const ExamRatingSummary: FC<ExamRatingSummaryProps> = ({ exam }) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examDetail,
  });
  const { language } = useLocaleRouter();
  const total = exam.totalReviews;
  const counts = {
    5: exam.ratingDistribution.stars5,
    4: exam.ratingDistribution.stars4,
    3: exam.ratingDistribution.stars3,
    2: exam.ratingDistribution.stars2,
    1: exam.ratingDistribution.stars1,
  } as const;

  return (
    <section aria-labelledby="exam-detail-rating" className={styles.block}>
      <h2 id="exam-detail-rating">
        <StarIcon aria-hidden focusable={false} />
        {t("ratingTitle")}
      </h2>

      {total === 0 ? (
        <p className={styles.muted} role="status">
          {t("noRatings")}
        </p>
      ) : (
        <div className={styles.ratingSummary}>
          <div className={styles.ratingBig}>
            <strong className={styles.ratingScore}>
              {exam.averageRating === null
                ? "—"
                : formatNumber(exam.averageRating, language, {
                    maximumFractionDigits: 1,
                  })}
            </strong>
            {exam.averageRating !== null && (
              <Rate
                disabled
                allowHalf
                value={exam.averageRating}
                className={styles.ratingStars}
                aria-label={t("ratingAverage", {
                  value: formatNumber(exam.averageRating, language, {
                    maximumFractionDigits: 1,
                  }),
                })}
              />
            )}
            <span className={styles.ratingCount}>
              {t("ratingCount", {
                count: formatNumber(total, language),
              })}
            </span>
          </div>
          <ul className={styles.ratingBars}>
            {STARS.map((stars) => {
              const count = counts[stars];
              const percent =
                total === 0 ? 0 : Math.round((count / total) * 100);
              return (
                <li key={stars}>
                  <span>
                    {t("ratingStars", {
                      count: formatNumber(stars, language),
                    })}
                  </span>
                  <span
                    className={styles.ratingTrack}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    aria-label={t("ratingStars", {
                      count: formatNumber(stars, language),
                    })}
                  >
                    <i style={{ width: `${percent}%` }} />
                  </span>
                  <span className={styles.ratingBarCount}>
                    {formatNumber(count, language)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
};
