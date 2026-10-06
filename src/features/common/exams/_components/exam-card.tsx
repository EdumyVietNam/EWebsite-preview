import { useRender } from "@/shared/hooks/use-render";
import type { FC, MouseEvent as ReactMouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import { ExamType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ClockIcon,
  FileDocumentIcon,
  ListChecklistIcon,
  ShieldCheckIcon,
  ShoppingCart01Icon,
  User01Icon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "./exam-card.module.scss";

interface ExamCardProps {
  exam: ExamResponse;
  adding: boolean;
  buying: boolean;
  onAddToCart: (examId: number) => void;
  onBuyNow: (examId: number) => void;
}

const gradientVariant = (exam: ExamResponse) => {
  const seed = exam.examCategoryId ?? exam.id;
  return (Math.abs(seed) % 6) + 1;
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getAvatarVariant = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  return (hash % 4) + 1;
};

export const ExamCard: FC<ExamCardProps> = ({
  exam,
  adding,
  buying,
  onAddToCart,
  onBuyNow,
}) => {
  const { renderCurrency } = useRender();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.exams,
  });
  const { language, buildPath } = useLocaleRouter();
  const navigate = useNavigate();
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
  // Chỉ dùng field thật từ BE: instructorName/instructorAvatarUrl trong ExamVM.
  // Không hardcode tên hay URL ảnh mẫu. Null => fallback trung thực bên dưới.
  const rawInstructor = exam.instructorName ?? null;
  const instructor =
    rawInstructor !== null &&
    rawInstructor !== undefined &&
    rawInstructor.trim() !== ""
      ? rawInstructor.trim()
      : null;
  const instructorAvatar = exam.instructorAvatarUrl ?? null;
  const displayInstructor = instructor ?? t("card.unknownInstructor");
  const avatarVariant = getAvatarVariant(displayInstructor);

  const handleCardClick = (event: ReactMouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button,a")) return;
    navigate(buildPath(`/exams/${exam.id}`));
  };

  const handleAddClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onAddToCart(exam.id);
  };

  const handleBuyClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onBuyNow(exam.id);
  };

  return (
    <article
      className={`${styles.card} ${styles.clickable}`}
      onClick={handleCardClick}
    >
      <div className={`${styles.cover} ${styles[`grad${gradientVariant(exam)}`]}`}>
        {exam.thumbnailUrl ? (
          <img
            alt={t("thumbnailAlt", { title: exam.title })}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
            src={exam.thumbnailUrl}
          />
        ) : (
          <FileDocumentIcon
            aria-hidden
            className={styles.coverIcon}
            focusable={false}
          />
        )}
        {discount > 0 && (
          <span className={styles.discount}>
            {t("promotion", { value: formatNumber(discount, language) })}
          </span>
        )}
        <button
          aria-busy={adding}
          aria-label={t("card.addToCartWithTitle", {
            title: exam.title,
          })}
          className={styles.coverCartButton}
          disabled={adding || buying}
          onClick={handleAddClick}
          title={t("card.addToCart")}
          type="button"
        >
          <ShoppingCart01Icon aria-hidden focusable={false} />
        </button>
        {!isStandalone && (
          <span className={`${styles.typeBadge} ${styles.courseBadge}`}>
            {t("typeCourse")}
          </span>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.topRow}>
          {exam.examCategoryName && (
            <span className={styles.category} title={exam.examCategoryName}>
              {exam.examCategoryName}
            </span>
          )}
          <span className={styles.perAttempt}>
            {t("card.perAttempt", {
              count: formatNumber(exam.questionsPerAttempt, language),
            })}
          </span>
        </div>
        <h3>
          <Link
            to={buildPath(`/exams/${exam.id}`)}
            className={styles.titleLink}
          >
            {exam.title}
          </Link>
        </h3>
        <p className={styles.description}>{exam.description ?? ""}</p>

        <div className={styles.bottom}>
          <p className={styles.meta}>
            <span className={styles.metaItem}>
              <ClockIcon aria-hidden focusable={false} />
              {t("durationMinutes", {
                count: formatNumber(exam.durationMinutes, language),
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className={styles.metaItem}>
              <ListChecklistIcon aria-hidden focusable={false} />
              {t("questionCount", {
                count: formatNumber(exam.totalQuestions, language),
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className={styles.metaItem}>
              <ShieldCheckIcon aria-hidden focusable={false} />
              {t("passingScore")}:{" "}
              {exam.passingScore === null
                ? t("passingScoreUnavailable")
                : t("card.passingScoreValue", {
                    value: formatNumber(exam.passingScore, language, {
                      maximumFractionDigits: 1,
                    }),
                  })}
            </span>
          </p>

          <div className={styles.instructorRow}>
            <span
              className={`${styles.avatar} ${styles[`av${avatarVariant}`]}`}
            >
              {instructorAvatar ? (
                <img
                  alt={displayInstructor}
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.hidden = true;
                  }}
                  src={instructorAvatar}
                />
              ) : instructor ? (
                getInitials(instructor)
              ) : (
                <User01Icon aria-hidden focusable={false} />
              )}
            </span>
            <span className={styles.instructorName}>{displayInstructor}</span>
            <span className={styles.instructorRole}>
              {t("card.instructorRole")}
            </span>
          </div>

          <div className={styles.footer}>
            {isStandalone ? (
              <>
                <p className={styles.price}>
                  <strong>
                    {effectivePrice === 0
                      ? t("free")
                      : renderCurrency({ value: effectivePrice, showUnit: true })}
                  </strong>
                  {hasPromotion && (
                    <s aria-label={t("card.originalPrice")}>
                      {renderCurrency({ value: exam.price, showUnit: true })}
                    </s>
                  )}
                </p>
                <button
                  aria-busy={buying}
                  aria-label={t("card.buyNowWithTitle", {
                    title: exam.title,
                  })}
                  className={styles.buyButton}
                  disabled={adding || buying}
                  onClick={handleBuyClick}
                  type="button"
                >
                  {buying ? t("card.buying") : t("card.buy")}
                </button>
              </>
            ) : (
              <p className={styles.courseAccess}>
                <small>{t("accessLabel")}</small>
                <strong>{t("includedWithCourse")}</strong>
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
