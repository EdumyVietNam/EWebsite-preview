import { Empty, Skeleton } from "antd";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  ClockIcon,
  ShoppingCart01Icon,
  StarIcon,
  User01Icon,
} from "@/shared/icons";
import { formatCurrency, formatNumber } from "@/shared/lib/i18n/formatters";
import { CourseComments } from "../_components/course-comments";
import { useCourseDetail } from "../hooks/use-course-detail";
import styles from "./course-detail.module.scss";

const CourseDetailPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath, language } = useLocaleRouter();
  const {
    courseId,
    course,
    isPending,
    isError,
    error,
    isFetching,
    refetch,
    isOwned,
    isOwnershipLoading,
    adding,
    buying,
    addToCart,
    buyNow,
    goToLearn,
  } = useCourseDetail();

  if (courseId === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.state}>
          <Empty description={t("detail.invalidId")} />
          <Button href={buildPath("/courses")}>{t("detail.backToList")}</Button>
        </div>
      </div>
    );
  }

  if (isPending) {
    return (
      <div aria-busy="true" aria-label={t("detail.loading")} className={styles.page}>
        <Skeleton active paragraph={{ rows: 6 }} title />
      </div>
    );
  }

  if (isError || course === null) {
    return (
      <div className={styles.page}>
        <ApiErrorState title={t("detail.error")} error={error} isRetrying={isFetching} onRetry={() => void refetch()} />
      </div>
    );
  }

  const promotionPrice = course.promotionPrice ?? null;
  const hasPromotion =
    promotionPrice !== null &&
    course.price > 0 &&
    promotionPrice < course.price;
  const effectivePrice =
    hasPromotion && promotionPrice !== null
      ? promotionPrice
      : course.price;
  const lessonCount =
    course.sections?.reduce(
      (total, section) => total + (section.lessons?.length ?? 0),
      0,
    ) ?? 0;
  const busy = adding || buying;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.cover}>
          {course.thumbnailUrl ? (
            <img
              alt={course.title}
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
              src={course.thumbnailUrl}
            />
          ) : (
            <BookOpenIcon aria-hidden focusable={false} />
          )}
        </div>
        <div className={styles.summary}>
          <h1>{course.title}</h1>
          {(course.instructorName ?? course.instructorAvatarUrl) && (
            <p className={styles.instructor}>
              {course.instructorAvatarUrl ? (
                <img alt="" src={course.instructorAvatarUrl} />
              ) : (
                <User01Icon aria-hidden focusable={false} />
              )}
              <span>{course.instructorName ?? t("detail.unknownInstructor")}</span>
            </p>
          )}
          <ul className={styles.stats}>
            <li>
              <BookOpenIcon aria-hidden focusable={false} />
              {t("card.lessons", {
                count: formatNumber(lessonCount, language),
              })}
            </li>
            <li>
              {t("card.exams", {
                count: formatNumber(course.totalExams, language),
              })}
            </li>
            {course.totalStudents > 0 && (
              <li>
                <User01Icon aria-hidden focusable={false} />
                {t("card.students", {
                  count: formatNumber(course.totalStudents, language),
                })}
              </li>
            )}
            {course.averageRating !== null && (
              <li>
                <StarIcon aria-hidden focusable={false} />
                {t("detail.ratingValue", {
                  value: formatNumber(course.averageRating, language, {
                    maximumFractionDigits: 1,
                  }),
                  count: formatNumber(course.totalReviews, language),
                })}
              </li>
            )}
            {course.totalDurationMinutes !== null &&
              course.totalDurationMinutes > 0 && (
                <li>
                  <ClockIcon aria-hidden focusable={false} />
                  {t("detail.durationValue", {
                    value: formatNumber(course.totalDurationMinutes, language),
                  })}
                </li>
              )}
          </ul>
          {course.description && (
            <p className={styles.description}>{course.description}</p>
          )}
          <div className={styles.purchase}>
            {isOwned ? (
              <Button appearance="primary" onClick={goToLearn}>
                <BookOpenIcon aria-hidden focusable={false} />
                {t("detail.learnNow")}
              </Button>
            ) : isOwnershipLoading ? (
              <Button appearance="primary" disabled loading>
                {t("card.buy")}
              </Button>
            ) : (
              <>
                <p className={styles.price}>
                  <strong>{formatCurrency(effectivePrice, language)}</strong>
                  {hasPromotion && (
                    <s>{formatCurrency(course.price, language)}</s>
                  )}
                </p>
                <Button disabled={busy} loading={adding} onClick={() => addToCart()}>
                  {!adding && (
                    <ShoppingCart01Icon aria-hidden focusable={false} />
                  )}
                  {t("card.addToCart")}
                </Button>
                <Button
                  appearance="primary"
                  disabled={busy}
                  loading={buying}
                  onClick={() => buyNow()}
                >
                  {t("card.buy")}
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {course.sections.length > 0 && (
        <section aria-label={t("detail.curriculum")} className={styles.sections}>
          <h2>{t("detail.curriculum")}</h2>
          <ol>
            {course.sections.map((section) => (
              <li key={section.id}>
                <h3>{section.title}</h3>
                {section.lessons.length > 0 && (
                  <ul>
                    {section.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <span>{lesson.title}</span>
                        {lesson.duration !== null && lesson.duration > 0 && (
                          <small>
                            {t("detail.durationValue", {
                              value: formatNumber(lesson.duration, language),
                            })}
                          </small>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <CourseComments courseId={course.id} />
    </div>
  );
};

export default CourseDetailPage;
