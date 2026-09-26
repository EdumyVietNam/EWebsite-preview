import type { LessonResponse } from "@/entities/viewmodels/lesson-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ChevronRightMDIcon, TrashEmptyIcon } from "@/shared/icons";
import { CourseStatusTag } from "../../../_components/course-status-tag";
import { LESSON_TYPE_KEYS } from "../../../hooks/course-content-options";
import styles from "../course-section.module.scss";

interface LessonListProps {
  editable: boolean;
  lessons: LessonResponse[];
  onDelete: (lessonId: number) => void;
  onOpen: (lessonId: number) => void;
}

export const LessonList = ({
  editable,
  lessons,
  onDelete,
  onOpen,
}: LessonListProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  if (lessons.length === 0) {
    return (
      <div className={styles.state}>
        <strong>{t("section.emptyTitle")}</strong>
        <p>{t("section.emptyDescription")}</p>
      </div>
    );
  }

  return lessons.map((lesson) => (
    <div className={styles.lesson} key={lesson.id}>
      <button type="button" onClick={() => onOpen(lesson.id)}>
        <span>{String(lesson.order).padStart(2, "0")}</span>
        <div>
          <strong>{lesson.title}</strong>
          <small>
            {t(
              lesson.duration
                ? "section.lessonMeta"
                : "section.lessonMetaNoDuration",
              {
                type: t(`contentTypes.${LESSON_TYPE_KEYS[lesson.type]}`),
                duration: lesson.duration,
              },
            )}
          </small>
        </div>
        <CourseStatusTag
          className={styles.statusTag}
          status={lesson.businessStatus}
        />
        <ChevronRightMDIcon />
      </button>
      {editable && (
        <Button
          aria-label={t("section.deleteLessonAria", {
            title: lesson.title,
          })}
          danger
          type="text"
          icon={<TrashEmptyIcon />}
          onClick={() => onDelete(lesson.id)}
        />
      )}
    </div>
  ));
};
