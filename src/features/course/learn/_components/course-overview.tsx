import type { CourseResponse } from "@/entities/viewmodels/course-response";
import type { CourseSectionResponse } from "@/entities/viewmodels/course-section-response";
import type { LessonResponse } from "@/entities/viewmodels/lesson-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  ClockIcon,
  StarIcon,
  User01Icon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/course-learn.module.scss";

interface CourseOverviewProps {
  course: CourseResponse;
  section: CourseSectionResponse | null;
  lesson: LessonResponse | null;
}

export const CourseOverview = ({
  course,
  section,
  lesson,
}: CourseOverviewProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();
  const lessonCount =
    course.sections?.reduce(
      (total, item) => total + (item.lessons?.length ?? 0),
      0,
    ) ?? 0;

  return (
    <div className={styles.overview}>
      <section aria-label={t("learn.overviewAbout")}>
        <h3>{t("learn.overviewAbout")}</h3>
        {course.description ? (
          <p>{course.description}</p>
        ) : (
          <p className={styles.muted}>{t("learn.lessonEmpty")}</p>
        )}
        <ul className={styles.overviewStats}>
          <li>
            <BookOpenIcon aria-hidden focusable={false} />
            {t("card.lessons", {
              count: formatNumber(lessonCount, language),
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
        {(course.instructorName ?? course.instructorAvatarUrl) && (
          <p className={styles.overviewInstructor}>
            {course.instructorAvatarUrl ? (
              <img alt="" src={course.instructorAvatarUrl} />
            ) : (
              <User01Icon aria-hidden focusable={false} />
            )}
            <span>{course.instructorName ?? t("detail.unknownInstructor")}</span>
          </p>
        )}
      </section>

      {lesson !== null && (
        <section aria-label={t("learn.overviewLesson")}>
          <h3>{t("learn.overviewLesson")}</h3>
          {section !== null && (
            <p className={styles.overviewEyebrow}>{section.title}</p>
          )}
          <h4>{lesson.title}</h4>
          {lesson.description ? (
            <p>{lesson.description}</p>
          ) : (
            section?.description && <p>{section.description}</p>
          )}
        </section>
      )}
    </div>
  );
};
