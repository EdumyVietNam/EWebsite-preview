import { Button } from "@/shared/components/button/button";
import type { CourseSectionResponse } from "@/entities/viewmodels/course-section-response";
import { LessonType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  CheckIcon,
  FileDocumentIcon,
  PlayCircleIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/course-learn.module.scss";

interface CourseCurriculumProps {
  sections: CourseSectionResponse[];
  selectedSectionId: number | null;
  selectedLessonId: number | null;
  isCompleting: boolean;
  onSelect: (sectionId: number, lessonId: number) => void;
  onCompleteSection: (sectionId: number) => void;
}

const lessonIcon = (type: number) => {
  if (type === LessonType.Video)
    return <PlayCircleIcon aria-hidden focusable={false} />;
  if (type === LessonType.Document)
    return <FileDocumentIcon aria-hidden focusable={false} />;
  return <BookOpenIcon aria-hidden focusable={false} />;
};

export const CourseCurriculum = ({
  sections,
  selectedSectionId,
  selectedLessonId,
  isCompleting,
  onSelect,
  onCompleteSection,
}: CourseCurriculumProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();

  return (
    <nav aria-label={t("learn.curriculum")} className={styles.curriculum}>
      <ol>
        {sections.map((section, sectionIndex) => {
          const lessons = [...(section.lessons ?? [])].sort(
            (left, right) => left.order - right.order,
          );
          return (
            <li className={styles.section} key={section.id}>
              <div className={styles.sectionHead}>
                <h3>
                  {t("learn.sectionLabel", {
                    index: formatNumber(sectionIndex + 1, language),
                  })}
                  {": "}
                  {section.title}
                </h3>
                {section.description && <p>{section.description}</p>}
                <Button
                  disabled={isCompleting}
                  loading={isCompleting}
                  onClick={() => onCompleteSection(section.id)}
                >
                  {!isCompleting && (
                    <CheckIcon aria-hidden focusable={false} />
                  )}
                  {t("learn.markSectionComplete")}
                </Button>
              </div>
              {lessons.length > 0 && (
                <ul>
                  {lessons.map((lesson) => {
                    const active =
                      section.id === selectedSectionId &&
                      lesson.id === selectedLessonId;
                    return (
                      <li key={lesson.id}>
                        <button
                          aria-current={active ? "true" : undefined}
                          className={`${styles.lessonButton} ${active ? styles.lessonActive : ""}`}
                          type="button"
                          onClick={() => onSelect(section.id, lesson.id)}
                        >
                          {lessonIcon(lesson.type)}
                          <span className={styles.lessonTitle}>{lesson.title}</span>
                          {lesson.duration !== null && lesson.duration > 0 && (
                            <small>
                              {t("detail.durationValue", {
                                value: formatNumber(lesson.duration, language),
                              })}
                            </small>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
