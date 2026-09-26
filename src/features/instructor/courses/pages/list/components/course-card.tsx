import { Tag } from "antd";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { Button } from "@/shared/components/button/button";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { EditPencil01Icon, TrashEmptyIcon } from "@/shared/icons";
import { CourseStatusTag } from "../../../_components/course-status-tag";
import styles from "../courses.module.scss";

interface CourseCardProps {
  course: CourseResponse;
  onDelete: (course: CourseResponse) => void;
  onOpen: (course: CourseResponse) => void;
}

export const CourseCard = ({ course, onDelete, onOpen }: CourseCardProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const readOnly =
    course.status !== GeneralStatus.Active ||
    course.businessStatus === BusinessStatus.PendingReview;
  const canDelete =
    course.businessStatus === BusinessStatus.Draft &&
    course.status === GeneralStatus.Active;

  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        {course.thumbnailUrl ? (
          <img
            alt={t("list.coverAlt", { title: course.title })}
            src={course.thumbnailUrl}
          />
        ) : (
          <span>EDUMY</span>
        )}
        <CourseStatusTag status={course.businessStatus} />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardMeta}>
          <span>
            {t("common.sectionsCount", {
              count: course.sections?.length ?? 0,
            })}
          </span>
          <span>
            {t("common.studentsCount", {
              count: course.totalStudents ?? 0,
            })}
          </span>
        </div>
        <h2>{course.title}</h2>
        <p>{course.description || t("list.missingDescription")}</p>
        {course.status !== GeneralStatus.Active && (
          <Tag color="error">{t("status.adminDisabled")}</Tag>
        )}
        {course.reviewNote && (
          <div className={styles.reviewNote}>
            {t("list.reviewNote", { note: course.reviewNote })}
          </div>
        )}
        <div className={styles.actions}>
          <Button
            appearance="outline"
            icon={<EditPencil01Icon />}
            onClick={() => onOpen(course)}
          >
            {readOnly ? t("list.view") : t("list.edit")}
          </Button>
          {canDelete && (
            <Button
              danger
              icon={<TrashEmptyIcon />}
              onClick={() => onDelete(course)}
            >
              {t("list.delete")}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
