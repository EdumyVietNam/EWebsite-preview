import { useRender } from "@/shared/hooks/use-render";
import { Empty, Skeleton } from "antd";
import { Link } from "react-router-dom";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  CheckIcon,
  ClockIcon,
  FileDocumentIcon,
  InfoIcon,
  PlayCircleIcon,
  ShoppingCart01Icon,
  StarIcon,
  User01Icon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { LessonType } from "@/shared/constants";
import { CourseComments } from "../_components/course-comments";
import { useCourseDetail } from "../hooks/use-course-detail";
import styles from "./course-detail.module.scss";

const lessonIcon = (type: number) => {
  if (type === LessonType.Video)
    return <PlayCircleIcon aria-hidden focusable={false} />;
  if (type === LessonType.Document)
    return <FileDocumentIcon aria-hidden focusable={false} />;
  return <BookOpenIcon aria-hidden focusable={false} />;
};

const CourseDetailPage = () => {
  const { renderCurrency } = useRender();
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
    progress,
    courseExam,
    isCourseExamLoading,
    attemptTotal,
    adding,
    buying,
    addToCart,
    buyNow,
    goToLearn,
    courseTypeName,
    tagName,
    subjectCategoryName,
  } = useCourseDetail();
  const { navigate } = useLocaleRouter();
  const examCompleted = (progress?.progress ?? 0) >= 100;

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
  const breadcrumbs = [courseTypeName, tagName, subjectCategoryName].filter(
    (name): name is string => name !== null && name.trim() !== "",
  );
  const updatedAt = course.updatedAt ?? course.createdAt;

  return (
    <div className={styles.page}>
      <section
        className={styles.hero}
        style={
          course.thumbnailUrl
            ? { backgroundImage: `url("${course.thumbnailUrl}")` }
            : undefined
        }
      >
        <div aria-hidden="true" className={styles.heroOverlay} />
        <div className={styles.heroMain}>
          {breadcrumbs.length > 0 && (
            <p className={styles.tags}>
              {breadcrumbs.map((name, index) => (
                <span key={name}>
                  {index > 0 && <span aria-hidden="true"> · </span>}
                  {name}
                </span>
              ))}
            </p>
          )}
          <h1>{course.title}</h1>
          {course.description && (
            <p className={styles.subtitle}>{course.description}</p>
          )}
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
          <p className={styles.updated}>
            {t("detail.lastUpdated", {
              date: formatDate(updatedAt, language, { dateStyle: "medium" }),
            })}
          </p>
        </div>
      </section>

      <div className={styles.layout}>
        <div className={styles.main}>
          {course.sections.length > 0 && (
            <section aria-label={t("detail.curriculum")} className={styles.sections}>
              <h2>{t("detail.curriculum")}</h2>
              <ol>
                {[...course.sections]
                  .sort((left, right) => left.order - right.order)
                  .map((section) => (
                    <li key={section.id}>
                      <h3>{section.title}</h3>
                      {section.description && (
                        <p className={styles.sectionDescription}>
                          {section.description}
                        </p>
                      )}
                      {section.lessons.length > 0 && (
                        <ul>
                          {[...section.lessons]
                            .sort((left, right) => left.order - right.order)
                            .map((lesson) => (
                              <li key={lesson.id}>
                                {lessonIcon(lesson.type)}
                                <span className={styles.lessonText}>
                                  {isOwned ? (
                                    <Link
                                      className={styles.lessonLink}
                                      to={`${buildPath(`/courses/${courseId}/learn`)}?sectionId=${section.id}&lessonId=${lesson.id}`}
                                    >
                                      {lesson.title}
                                    </Link>
                                  ) : (
                                    <span>{lesson.title}</span>
                                  )}
                                </span>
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

        <aside className={styles.side}>
          <div className={styles.purchaseCard}>
            <div className={styles.purchaseBody}>
              {isOwned ? (
                <>
                  {course.enrolledAt && (
                    <p className={styles.ownedSince}>
                      {t("detail.ownedSince", {
                        date: formatDate(course.enrolledAt, language, {
                          dateStyle: "medium",
                        }),
                      })}
                    </p>
                  )}
                  {progress !== null && (
                    <>
                      <div
                        aria-label={t("learn.progress", {
                          value: formatNumber(Math.round(progress.progress), language),
                        })}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(progress.progress)}
                        className={styles.miniTrack}
                        role="progressbar"
                      >
                        <span style={{ width: `${Math.min(100, Math.max(0, progress.progress))}%` }} />
                      </div>
                      <p className={styles.miniMeta}>
                        {t("learn.sectionsProgress", {
                          completed: formatNumber(progress.completedSections, language),
                          total: formatNumber(progress.totalSections, language),
                        })}
                      </p>
                    </>
                  )}
                  <Button appearance="primary" onClick={() => goToLearn()}>
                    <BookOpenIcon aria-hidden focusable={false} />
                    {t("detail.learnNow")}
                  </Button>
                  {(isCourseExamLoading || courseExam !== null) && (
                    <>
                      <Button
                        appearance="outline"
                        disabled={!examCompleted || courseExam === null}
                        loading={isCourseExamLoading}
                        onClick={() =>
                          courseExam &&
                          navigate(
                            `${buildPath(`/exams/${courseExam.id}/take`)}?courseId=${courseId}`,
                          )
                        }
                      >
                        {t("detail.takeExam")}
                      </Button>
                      {attemptTotal > 0 && courseExam && (
                        <Button
                          appearance="outline"
                          onClick={() =>
                            navigate(
                              `${buildPath(`/exams/${courseExam.id}/history`)}?courseId=${courseId}`,
                            )
                          }
                        >
                          {t("detail.examHistory")}
                        </Button>
                      )}
                      <p className={styles.examNote}>
                        <InfoIcon
                          aria-hidden
                          className={styles.noteIcon}
                          focusable={false}
                        />
                        <span>{t("detail.examNote")}</span>
                      </p>
                    </>
                  )}
                </>
              ) : isOwnershipLoading ? (
                <Button appearance="primary" disabled loading>
                  {t("card.buy")}
                </Button>
              ) : (
                <>
                  <p className={styles.price}>
                    <strong>{renderCurrency({ value: effectivePrice, showUnit: true })}</strong>
                    {hasPromotion && (
                      <s>{renderCurrency({ value: course.price, showUnit: true })}</s>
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
                  <ul className={styles.assurances}>
                    <li>
                      <BookOpenIcon aria-hidden focusable={false} />
                      {t("card.lessons", {
                        count: formatNumber(lessonCount, language),
                      })}
                    </li>
                    <li>
                      <ClockIcon aria-hidden focusable={false} />
                      {course.totalDurationMinutes !== null &&
                      course.totalDurationMinutes > 0
                        ? t("detail.durationValue", {
                            value: formatNumber(course.totalDurationMinutes, language),
                          })
                        : t("card.exams", {
                            count: formatNumber(course.totalExams, language),
                          })}
                    </li>
                    <li>
                      <CheckIcon aria-hidden focusable={false} />
                      {t("detail.lifetimeAccess")}
                    </li>
                  </ul>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetailPage;
