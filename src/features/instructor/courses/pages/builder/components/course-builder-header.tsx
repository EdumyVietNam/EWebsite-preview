import { Tag } from "antd";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { Button } from "@/shared/components/button/button";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CourseStatusTag } from "../../../_components/course-status-tag";
import styles from "../course-builder.module.scss";

interface CourseBuilderHeaderProps {
  archivePending: boolean;
  course: CourseResponse;
  lessonCount: number;
  moveDraftPending: boolean;
  onArchive: () => void;
  onEditMetadata: () => void;
  onMoveDraft: () => void;
  onSubmitReview: () => void;
  onWithdrawReview: () => void;
  withdrawPending: boolean;
}

export const CourseBuilderHeader = ({
  archivePending,
  course,
  lessonCount,
  moveDraftPending,
  onArchive,
  onEditMetadata,
  onMoveDraft,
  onSubmitReview,
  onWithdrawReview,
  withdrawPending,
}: CourseBuilderHeaderProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const active = course.status === GeneralStatus.Active;

  return (
    <header className={styles.header}>
      <div>
        <div className={styles.tags}>
          <CourseStatusTag status={course.businessStatus} />
          {!active && <Tag color="error">{t("status.disabled")}</Tag>}
        </div>
        <h1>{course.title}</h1>
        <p>
          {t("builder.meta", {
            id: course.id,
            sections: course.sections.length,
            lessons: lessonCount,
          })}
        </p>
      </div>
      <div className={styles.headerActions}>
        {active &&
          (course.businessStatus === BusinessStatus.Draft ||
            course.businessStatus === BusinessStatus.Published) && (
            <Button appearance="outline" onClick={onEditMetadata}>
              {course.businessStatus === BusinessStatus.Published
                ? t("builder.actions.updatePrice")
                : t("builder.actions.editInformation")}
            </Button>
          )}
        {active && course.businessStatus === BusinessStatus.Draft && (
          <Button appearance="primary" onClick={onSubmitReview}>
            {t("builder.actions.submitReview")}
          </Button>
        )}
        {course.businessStatus === BusinessStatus.PendingReview && (
          <Button
            appearance="outline"
            loading={withdrawPending}
            onClick={onWithdrawReview}
          >
            {t("builder.actions.withdrawReview")}
          </Button>
        )}
        {course.businessStatus === BusinessStatus.Published && (
          <>
            <Button
              appearance="outline"
              loading={archivePending}
              onClick={onArchive}
            >
              {t("builder.actions.archive")}
            </Button>
            <Button
              appearance="outline"
              loading={moveDraftPending}
              onClick={onMoveDraft}
            >
              {t("builder.actions.moveToDraft")}
            </Button>
          </>
        )}
      </div>
    </header>
  );
};
