import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import { getApiError } from "@/shared/api/api-error";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { AddPlusIcon, ChevronRightMDIcon } from "@/shared/icons";
import { ExamBasicForm } from "@/features/instructor/exams/_components/exam-basic-form";
import { CourseExamMedia } from "./course-exam-media";
import styles from "../course-builder.module.scss";

interface CourseExamsProps {
  courseId: number;
  editable: boolean;
}

export const CourseExams = ({ courseId, editable }: CourseExamsProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const client = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const examsQuery = useQuery(examQueryOptions.byCourse(courseId));
  const exam = examsQuery.data ?? null;
  const isNotFound =
    examsQuery.isError && getApiError(examsQuery.error).kind === "not-found";

  return (
    <>
      <div className={styles.curriculumHeader}>
        <div>
          <span>{t("builder.exams.eyebrow")}</span>
          <h2>{t("builder.exams.title")}</h2>
        </div>
        {editable && exam == null && !showForm && (
          <Button
            appearance="primary"
            className={styles.addButton}
            icon={<AddPlusIcon />}
            onClick={() => setShowForm(true)}
          >
            {t("builder.exams.addExam")}
          </Button>
        )}
      </div>
      <div className={styles.sections}>
        {examsQuery.isLoading ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : examsQuery.isError && !isNotFound ? (
          <div className={styles.empty}>
            <strong>{t("builder.exams.loadError")}</strong>
            <p>{t("builder.exams.loadErrorHint")}</p>
            <Button appearance="outline" onClick={() => void examsQuery.refetch()}>
              {t("common.retry")}
            </Button>
          </div>
        ) : exam == null ? (
          showForm && editable ? (
            <div className={styles.examFormCard}>
              <ExamBasicForm
                attachedCourseId={courseId}
                hideGuide
                submitLabel={t("builder.exams.createExam")}
                cancelLabel={t("common.cancel")}
                onCancel={() => setShowForm(false)}
                onCreated={async () => {
                  setShowForm(false);
                  setExpanded(false);
                  await client.invalidateQueries({
                    queryKey: courseQueryKeys.examByCourse(courseId),
                  });
                }}
              />
            </div>
          ) : (
            <div className={styles.empty}>
              <strong>{t("builder.exams.emptyTitle")}</strong>
              <p>{t("builder.exams.emptyDescription")}</p>
              {editable && (
                <Button appearance="outline" onClick={() => setShowForm(true)}>
                  {t("builder.exams.createExam")}
                </Button>
              )}
            </div>
          )
        ) : (
          <>
            <button
              className={styles.section}
              key={exam.id}
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              <span className={styles.order}>{t("builder.exams.cardKind")}</span>
              <div>
                <strong>{exam.title}</strong>
                <small>
                  {t("builder.exams.meta", {
                    count: exam.totalQuestions,
                    duration: exam.durationMinutes,
                  })}
                </small>
              </div>
              <ChevronRightMDIcon />
            </button>
            {expanded && (
              <CourseExamMedia
                courseId={courseId}
                examId={exam.id}
                editable={editable}
              />
            )}
          </>
        )}
      </div>
    </>
  );
};
