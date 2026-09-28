import { useState } from "react";
import { Button } from "@/shared/components/button/button";
import type { CourseSectionResponse } from "@/entities/viewmodels/course-section-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  BookOpenIcon,
  CheckIcon,
  ChevronDownIcon,
  FileDocumentIcon,
  PlayCircleIcon,
} from "@/shared/icons";
import { LessonType } from "@/shared/constants";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import styles from "../pages/course-learn.module.scss";

const lessonIcon = (type: number) => {
  if (type === LessonType.Video)
    return <PlayCircleIcon aria-hidden focusable={false} />;
  if (type === LessonType.Document)
    return <FileDocumentIcon aria-hidden focusable={false} />;
  return <BookOpenIcon aria-hidden focusable={false} />;
};

interface CourseCurriculumProps {
  sections: CourseSectionResponse[];
  selectedSectionId: number | null;
  selectedLessonId: number | null;
  completedSectionIds: ReadonlySet<number>;
  isCompleting: boolean;
  onSelect: (sectionId: number, lessonId: number) => void;
  onCompleteSection: (sectionId: number) => void;
}

export const CourseCurriculum = ({
  sections,
  selectedSectionId,
  selectedLessonId,
  completedSectionIds,
  isCompleting,
  onSelect,
  onCompleteSection,
}: CourseCurriculumProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { language } = useLocaleRouter();
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(
    () =>
      new Set(
        selectedSectionId !== null
          ? [selectedSectionId]
          : sections.length > 0
            ? [sections[0].id]
            : [],
      ),
  );

  const toggleSection = (sectionId: number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  return (
    <nav aria-label={t("learn.curriculum")} className={styles.curriculum}>
      <h2 className={styles.curriculumTitle}>{t("learn.courseContent")}</h2>
      <ol>
        {sections.map((section, sectionIndex) => {
          const lessons = [...(section.lessons ?? [])].sort(
            (left, right) => left.order - right.order,
          );
          const done = completedSectionIds.has(section.id);
          const open = expanded.has(section.id);
          const minutes = lessons.reduce(
            (total, lesson) =>
              total + (lesson.duration !== null && lesson.duration > 0 ? lesson.duration : 0),
            0,
          );
          return (
            <li className={styles.section} key={section.id}>
              <button
                aria-expanded={open}
                className={styles.sectionToggle}
                type="button"
                onClick={() => toggleSection(section.id)}
              >
                <span className={styles.sectionToggleText}>
                  <strong>
                    {t("learn.sectionLabel", {
                      index: formatNumber(sectionIndex + 1, language),
                    })}
                    {": "}
                    {section.title}
                  </strong>
                  <small>
                    {t("learn.sectionMeta", {
                      completed: formatNumber(done ? lessons.length : 0, language),
                      total: formatNumber(lessons.length, language),
                      duration: t("detail.durationValue", {
                        value: formatNumber(minutes, language),
                      }),
                    })}
                  </small>
                </span>
                <ChevronDownIcon
                  aria-hidden
                  className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`}
                  focusable={false}
                />
              </button>
              {open && (
                <>
                  {section.description && <p className={styles.sectionDescription}>{section.description}</p>}
                  {done ? (
                    <span className={styles.sectionDone}>
                      <CheckIcon aria-hidden focusable={false} />
                      {t("learn.sectionDone")}
                    </span>
                  ) : (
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
                  )}
                  {lessons.length > 0 && (
                    <ul>
                      {lessons.map((lesson) => {
                        const active =
                          section.id === selectedSectionId &&
                          lesson.id === selectedLessonId;
                        return (
                          <li key={lesson.id}>
                            <button
                              aria-current={active ? true : undefined}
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
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
