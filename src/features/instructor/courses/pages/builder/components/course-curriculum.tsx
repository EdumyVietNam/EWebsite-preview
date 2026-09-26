import type { CourseSectionResponse } from "@/entities/viewmodels/course-section-response";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { AddPlusIcon, ChevronRightMDIcon } from "@/shared/icons";
import styles from "../course-builder.module.scss";

interface CourseCurriculumProps {
  editable: boolean;
  onAddSection: () => void;
  onOpenSection: (sectionId: number) => void;
  sections: CourseSectionResponse[];
}

export const CourseCurriculum = ({
  editable,
  onAddSection,
  onOpenSection,
  sections,
}: CourseCurriculumProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <>
      <div className={styles.curriculumHeader}>
        <div>
          <span>{t("builder.curriculum.eyebrow")}</span>
          <h2>{t("builder.curriculum.title")}</h2>
        </div>
        {editable && (
          <Button
            appearance="primary"
            className={styles.addButton}
            icon={<AddPlusIcon />}
            onClick={onAddSection}
          >
            {t("builder.curriculum.addSection")}
          </Button>
        )}
      </div>
      <div className={styles.sections}>
        {sections.length === 0 ? (
          <div className={styles.empty}>
            <strong>{t("builder.curriculum.emptyTitle")}</strong>
            <p>{t("builder.curriculum.emptyDescription")}</p>
            {editable && (
              <Button appearance="outline" onClick={onAddSection}>
                {t("builder.curriculum.createSection")}
              </Button>
            )}
          </div>
        ) : (
          [...sections]
            .sort((a, b) => a.order - b.order)
            .map((section) => (
              <button
                className={styles.section}
                key={section.id}
                type="button"
                onClick={() => onOpenSection(section.id)}
              >
                <span className={styles.order}>
                  {String(section.order).padStart(2, "0")}
                </span>
                <div>
                  <strong>{section.title}</strong>
                  <small>
                    {t("builder.curriculum.sectionMeta", {
                      count: section.lessons?.length ?? 0,
                      description:
                        section.description || t("common.noDescription"),
                    })}
                  </small>
                </div>
                <ChevronRightMDIcon />
              </button>
            ))
        )}
      </div>
    </>
  );
};
