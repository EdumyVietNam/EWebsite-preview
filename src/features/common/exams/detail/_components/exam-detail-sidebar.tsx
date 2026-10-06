import { useRender } from "@/shared/hooks/use-render";
import type { FC } from "react";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import type { ISODateString } from "@/shared/types/iso-date-string";
import { ExamType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { Button } from "@/shared/components/button/button";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ClockIcon,
  PlayIcon,
  ShieldCheckIcon,
  ShoppingCart01Icon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/exam-detail.module.scss";

interface ExamDetailSidebarProps {
  exam: ExamResponse;
  isOwned: boolean;
  ownedAt: ISODateString | null;
  canStartExam: boolean;
  isInCart: boolean;
  attemptsTotal: number | null;
  adding: boolean;
  buying: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onStartExam: () => void;
  onViewHistory: () => void;
  onGoToCart: () => void;
}

export const ExamDetailSidebar: FC<ExamDetailSidebarProps> = ({
  exam,
  isOwned,
  ownedAt,
  canStartExam,
  isInCart,
  attemptsTotal,
  adding,
  buying,
  onAddToCart,
  onBuyNow,
  onStartExam,
  onViewHistory,
  onGoToCart,
}) => {
  const { renderCurrency } = useRender();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examDetail,
  });
  const { language } = useLocaleRouter();
  const isStandalone = exam.type === ExamType.Standalone;
  const promotionPrice = exam.promotionPrice ?? null;
  const hasPromotion =
    promotionPrice !== null &&
    exam.price > 0 &&
    promotionPrice < exam.price;
  const effectivePrice =
    hasPromotion && promotionPrice !== null
      ? promotionPrice
      : exam.price;
  const discount = hasPromotion
    ? Math.round((1 - effectivePrice / exam.price) * 100)
    : 0;
  const busy = adding || buying;

  return (
    <aside aria-label={exam.title} className={styles.sidebar}>
      <div className={styles.panel}>
        {!isOwned && isStandalone && (
          <p className={styles.priceBlock}>
            <strong>
              {effectivePrice === 0
                ? t("free")
                : renderCurrency({ value: effectivePrice, showUnit: true })}
            </strong>
            {hasPromotion && (
              <>
                <s aria-label={t("originalPrice")}>
                  {renderCurrency({ value: exam.price, showUnit: true })}
                </s>
                <span className={styles.discount}>
                  {t("promotion", {
                    value: formatNumber(discount, language),
                  })}
                </span>
              </>
            )}
          </p>
        )}

        {isOwned ? (
          <div className={styles.actions}>
            {ownedAt && (
              <p className={styles.ownedSince}>
                {t("ownedSince", {
                  date: formatDate(ownedAt, language),
                })}
              </p>
            )}
            {canStartExam ? (
              <Button appearance="primary" block onClick={onStartExam}>
                <PlayIcon aria-hidden focusable={false} />
                {t("startExam")}
              </Button>
            ) : (
              <p className={styles.ownedSince}>{t("unavailableForNewAttempt")}</p>
            )}
            <Button
              appearance="outline"
              block
              onClick={onViewHistory}
            >
              <ClockIcon aria-hidden focusable={false} />
              {t("viewHistory")}
            </Button>
          </div>
        ) : isInCart ? (
          <div className={styles.actions}>
            <p className={styles.inCart}>{t("inCart")}</p>
            <Button
              appearance="secondary"
              block
              onClick={onGoToCart}
            >
              <ShoppingCart01Icon aria-hidden focusable={false} />
              {t("goToCart")}
            </Button>
          </div>
        ) : (
          <div className={styles.actions}>
            <Button
              appearance="secondary"
              block
              loading={buying}
              disabled={busy}
              onClick={onBuyNow}
            >
              {!buying && (
                <ShoppingCart01Icon aria-hidden focusable={false} />
              )}
              {buying ? t("buying") : t("buyNow")}
            </Button>
            <Button
              appearance="outline"
              block
              loading={adding}
              disabled={busy}
              onClick={onAddToCart}
            >
              {adding ? t("addingToCart") : t("addToCart")}
            </Button>
          </div>
        )}

        <dl className={styles.miniGrid}>
          <div>
            <dt>{t("durationLabel")}</dt>
            <dd>
              {t("minutesUnit", {
                count: formatNumber(exam.durationMinutes, language),
              })}
            </dd>
          </div>
          <div>
            <dt>{t("perAttemptLabel")}</dt>
            <dd>
              {t("perAttemptValue", {
                count: formatNumber(exam.questionsPerAttempt, language),
              })}
            </dd>
          </div>
          <div>
            <dt>{t("totalQuestionsLabel")}</dt>
            <dd>
              {t("totalQuestionsValue", {
                count: formatNumber(exam.totalQuestions, language),
              })}
            </dd>
          </div>
          <div>
            <dt>{t("scoreLabel")}</dt>
            <dd>
              {t("scoreValue", {
                count: formatNumber(exam.maxScore, language),
              })}
            </dd>
          </div>
          <div>
            <dt>{t("passingScoreLabel")}</dt>
            <dd>
              {exam.passingScore === null
                ? t("passingScoreUnavailable")
                : t("passingScoreValue", {
                    value: formatNumber(exam.passingScore, language, {
                      maximumFractionDigits: 1,
                    }),
                  })}
            </dd>
          </div>
          <div>
            <dt>{t("attemptsLabel")}</dt>
            <dd>
              {t("attemptsValue", {
                count: formatNumber(attemptsTotal ?? 0, language),
              })}
            </dd>
          </div>
        </dl>
      </div>

      <p className={styles.guarantee}>
        <ShieldCheckIcon aria-hidden focusable={false} />
        {t("guarantee")}
      </p>
    </aside>
  );
};
