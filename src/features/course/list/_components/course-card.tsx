import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import type { FC, MouseEvent as ReactMouseEvent } from "react";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  FileDocumentIcon,
  ShoppingCart01Icon,
  StarIcon,
  User01Icon,
} from "@/shared/icons";
import { formatCurrency, formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "./course-card.module.scss";

interface CourseCardProps {
  course: CourseResponse;
  courseTypeName: string | null;
  tagName: string | null;
  subjectCategoryName: string | null;
  instructorName: string | null;
  detailHref: string;
  adding: boolean;
  buying: boolean;
  onAddToCart: (courseId: number) => void;
  onBuyNow: (courseId: number) => void;
}

const countLessons = (course: CourseResponse) =>
  course.sections?.reduce(
    (total, section) => total + (section.lessons?.length ?? 0),
    0,
  ) ?? 0;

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

export const CourseCard: FC<CourseCardProps> = ({
  course,
  courseTypeName,
  tagName,
  subjectCategoryName,
  instructorName,
  detailHref,
  adding,
  buying,
  onAddToCart,
  onBuyNow,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();
  const navigate = useNavigate();
  const lessonCount = countLessons(course);
  const promotionPrice = course.promotionPrice ?? null;
  const hasPromotion =
    promotionPrice !== null &&
    course.price > 0 &&
    promotionPrice < course.price;
  const effectivePrice =
    hasPromotion && promotionPrice !== null
      ? promotionPrice
      : course.price;
  const discount = hasPromotion
    ? Math.round((1 - effectivePrice / course.price) * 100)
    : 0;
  // Chỉ dùng field thật từ BE: instructorName/instructorAvatarUrl trong CourseVM.
  // Không hardcode tên hay URL ảnh mẫu. Null => fallback trung thực bên dưới.
  const rawInstructor = instructorName ?? course.instructorName;
  const instructor =
    rawInstructor !== null && rawInstructor !== undefined && rawInstructor.trim() !== ""
      ? rawInstructor.trim()
      : null;
  const instructorAvatar = course.instructorAvatarUrl ?? null;
  const displayInstructor = instructor ?? t("detail.unknownInstructor");
  const avatarVariant = getAvatarVariant(displayInstructor);
  const averageRating = course.averageRating ?? null;
  const totalReviews = course.totalReviews ?? 0;
  const totalStudents = course.totalStudents ?? 0;
  const hasRating =
    averageRating !== null &&
    Number.isFinite(averageRating) &&
    totalReviews > 0;

  // Vùng tags chỉ hiện 1 hàng nên pill đứng cuối dễ bị ẩn. Loại khóa học
  // đứng đầu cố định, thứ tự 2 tag còn lại random 1 lần khi mount: mỗi lần
  // reload/rời trang rồi quay lại sẽ xếp khác, còn trong phiên xem thì đứng yên.
  const [secondaryFirst] = useState(() => Math.random() < 0.5);
  const secondaryTags = [
    tagName,
    subjectCategoryName,
  ].filter((name): name is string => name !== null);
  const orderedSecondaryTags = secondaryFirst
    ? secondaryTags
    : [...secondaryTags].reverse();

  const handleCardClick = (event: ReactMouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button,a")) return;
    navigate(detailHref);
  };

  const handleAddClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onAddToCart(course.id);
  };

  const handleBuyClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onBuyNow(course.id);
  };

  return (
    <article
      className={`${styles.card} ${styles.clickable}`}
      onClick={handleCardClick}
    >
      <div className={styles.cover}>
        {course.thumbnailUrl ? (
          <img
            alt={course.title}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
            src={course.thumbnailUrl}
          />
        ) : (
          <img
            alt=""
            aria-hidden
            className={styles.logoFallback}
            loading="lazy"
            src="/favicon.png"
          />
        )}
        {discount > 0 && (
          <span className={styles.discount}>
            {t("card.discount", { value: formatNumber(discount, language) })}
          </span>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.tags}>
          {courseTypeName && (
            <span className={styles.category} title={courseTypeName}>
              {courseTypeName}
            </span>
          )}
          {orderedSecondaryTags.map((name) => (
            <span className={styles.tag} key={name} title={name}>
              {name}
            </span>
          ))}
        </div>
        <h3>
          <Link className={styles.titleLink} to={detailHref}>
            {course.title}
          </Link>
        </h3>
        {course.description && (
          <p className={styles.description}>{course.description}</p>
        )}
        <p className={styles.meta}>
          {hasRating && averageRating !== null ? (
            <span
              aria-label={t("card.rating", {
                value: formatNumber(averageRating, language, {
                  maximumFractionDigits: 1,
                }),
              })}
              className={styles.ratingValue}
            >
              <StarIcon
                aria-hidden
                className={styles.star}
                focusable={false}
              />
              {formatNumber(averageRating, language, {
                maximumFractionDigits: 1,
              })}{" "}
              (
              {t("card.reviews", {
                count: formatNumber(totalReviews, language),
              })}
              )
            </span>
          ) : (
            <span className={styles.noRating}>{t("card.noRating")}</span>
          )}
        </p>

        <div className={styles.bottom}>
          <hr className={styles.dividerDashed} />

          <p className={`${styles.meta} ${styles.statsMeta}`}>
            <span className={styles.metaItem}>
              <BookOpenIcon aria-hidden focusable={false} />
              {t("card.lessons", {
                count: formatNumber(lessonCount, language),
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className={styles.metaItem}>
              <FileDocumentIcon aria-hidden focusable={false} />
              {t("card.exams", {
                count: formatNumber(course.totalExams ?? 0, language),
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className={styles.metaItem}>
              <User01Icon aria-hidden focusable={false} />
              {t("card.students", {
                count: formatNumber(totalStudents, language),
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

          <hr className={styles.dividerSolid} />

          <div className={styles.footer}>
            <p className={styles.price}>
              <strong>{formatCurrency(effectivePrice, language)}</strong>
              {hasPromotion && (
                <s aria-label={t("card.originalPrice")}>
                  {formatCurrency(course.price, language)}
                </s>
              )}
            </p>
            <div className={styles.actions}>
              <button
                aria-busy={adding}
                aria-label={t("card.addToCartWithTitle", { title: course.title })}
                className={styles.cartIconButton}
                disabled={adding || buying}
                onClick={handleAddClick}
                title={t("card.addToCart")}
                type="button"
              >
                <ShoppingCart01Icon aria-hidden focusable={false} />
              </button>
              <button
                aria-busy={buying}
                aria-label={t("card.buyNowWithTitle", { title: course.title })}
                className={styles.buyButton}
                disabled={adding || buying}
                onClick={handleBuyClick}
                type="button"
              >
                {buying ? t("card.buying") : t("card.buy")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
