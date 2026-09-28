import { Empty, Skeleton } from "antd";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { getApiError } from "@/shared/api/api-error";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CourseCurriculum } from "../_components/course-curriculum";
import { CourseProgressHeader } from "../_components/course-progress-header";
import { LessonViewer } from "../_components/lesson-viewer";
import { useCourseLearn } from "../hooks/use-course-learn";
import styles from "./course-learn.module.scss";

const CourseLearnPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const { buildPath } = useLocaleRouter();
  const {
    courseId,
    course,
    isPending,
    isCourseError,
    courseError,
    isCourseFetching,
    refetchCourse,
    progress,
    isProgressPending,
    isProgressError,
    progressError,
    isProgressFetching,
    refetchProgress,
    sections,
    selected,
    selectLesson,
    completeSection,
    isCompleting,
  } = useCourseLearn();

  if (courseId === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.state}>
          <Empty description={t("learn.invalidId")} />
          <Button href={buildPath("/courses")}>{t("learn.backToList")}</Button>
        </div>
      </div>
    );
  }

  if (isPending) {
    return (
      <div aria-busy="true" aria-label={t("learn.loading")} className={styles.page}>
        <Skeleton active paragraph={{ rows: 6 }} title />
      </div>
    );
  }

  if (isCourseError || course === null) {
    return (
      <div className={styles.page}>
        <ApiErrorState
          title={t("learn.error")}
          error={courseError}
          isRetrying={isCourseFetching}
          onRetry={() => void refetchCourse()}
        />
      </div>
    );
  }

  if (isProgressError) {
    const kind = getApiError(progressError).kind;
    if (kind === "not-found" || kind === "forbidden") {
      return (
        <div className={styles.page}>
          <div className={styles.state}>
            <Empty description={t("learn.notEnrolledTitle")} />
            <p>{t("learn.notEnrolledDescription")}</p>
            <div className={styles.stateActions}>
              <Button appearance="primary" href={buildPath(`/courses/${courseId}`)}>
                {t("learn.backToDetail")}
              </Button>
              <Button href={buildPath("/courses")}>{t("learn.backToList")}</Button>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className={styles.page}>
        <ApiErrorState
          title={t("learn.error")}
          error={progressError}
          isRetrying={isProgressFetching}
          onRetry={() => void refetchProgress()}
        />
        <div className={styles.stateActions}>
          <Button href={buildPath(`/courses/${courseId}`)}>
            {t("learn.backToDetail")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>{course.title}</h1>
      </header>

      <CourseProgressHeader progress={progress} isPending={isProgressPending} />

      {sections.length === 0 ? (
        <div className={styles.state}>
          <Empty description={t("learn.lessonEmpty")} />
          <Button href={buildPath(`/courses/${courseId}`)}>
            {t("learn.backToDetail")}
          </Button>
        </div>
      ) : (
        <div className={styles.layout}>
          <CourseCurriculum
            sections={sections}
            selectedSectionId={selected?.sectionId ?? null}
            selectedLessonId={selected?.lesson.id ?? null}
            isCompleting={isCompleting}
            onSelect={selectLesson}
            onCompleteSection={completeSection}
          />
          <div className={styles.content}>
            <LessonViewer lesson={selected?.lesson ?? null} />
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseLearnPage;
