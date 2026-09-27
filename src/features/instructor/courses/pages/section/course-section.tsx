import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Form } from "antd";
import { useParams } from "react-router-dom";
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { lessonMutationOptions } from "@/entities/queries/course-module/lesson.query";
import { sectionMutationOptions } from "@/entities/queries/course-module/section.query";
import { getApiError } from "@/shared/api/api-error";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { BusinessStatus, GeneralStatus, LessonType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  AddPlusIcon,
  EditPencil01Icon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseBackButton } from "../../_components/course-back-button";
import type {
  LessonFormValues,
  SectionFormValues,
} from "../../_components/course-form-fields";
import { LessonList } from "./components/lesson-list";
import { SectionDialogs } from "./components/section-dialogs";
import styles from "./course-section.module.scss";

const InstructorCourseSectionPage = () => {
  const { id: idParam, sectionId: sectionParam } = useParams();
  const courseId = Number(idParam);
  const sectionId = Number(sectionParam);
  const { buildPath, navigate } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const client = useQueryClient();
  const [lessonOpen, setLessonOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteSectionOpen, setDeleteSectionOpen] = useState(false);
  const [lessonForm] = Form.useForm<LessonFormValues>();
  const [sectionForm] = Form.useForm<SectionFormValues>();
  const query = useQuery(courseQueryOptions.getInstructorById(courseId));
  const refresh = () =>
    client.invalidateQueries({
      queryKey: courseQueryKeys.instructorCourseDetail(courseId),
    });
  const section = query.data?.sections.find((item) => item.id === sectionId);
  const editable =
    query.data?.status === GeneralStatus.Active &&
    query.data.businessStatus === BusinessStatus.Draft;
  const addLesson = useMutation(lessonMutationOptions.create(client));
  const updateSection = useMutation(sectionMutationOptions.update(client));
  const removeLesson = useMutation(lessonMutationOptions.delete(client));
  const removeSection = useMutation(sectionMutationOptions.delete(client));

  const handleAddLesson = (values: LessonFormValues) => {
    addLesson.mutate(
      {
        sectionId,
        title: values.title.trim(),
        type: values.type,
        duration: values.duration,
        order: values.order,
      },
      {
        onSuccess: async (lesson) => {
          await refresh();
          setLessonOpen(false);
          lessonForm.resetFields();
          toast.success(t("section.toasts.lessonCreated"));
          navigate(
            buildPath(
              `/instructor-panel/courses/${courseId}/sections/${sectionId}/lessons/${lesson.id}`,
            ),
          );
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  const handleUpdateSection = (values: SectionFormValues) => {
    updateSection.mutate(
      {
        id: sectionId,
        payload: {
          id: sectionId,
          title: values.title.trim(),
          description: values.description,
          courseId,
          order: values.order,
        },
      },
      {
        onSuccess: async () => {
          await refresh();
          setEditOpen(false);
          toast.success(t("section.toasts.updated"));
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  const handleRemoveLesson = (lessonId: number) => {
    removeLesson.mutate(lessonId, {
      onSuccess: async () => {
        await refresh();
        setDeleteId(null);
        toast.success(t("section.toasts.lessonDeleted"));
      },
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  const handleRemoveSection = () => {
    removeSection.mutate(sectionId, {
      onSuccess: async () => {
        await refresh();
        toast.success(t("section.toasts.deleted"));
        navigate(buildPath(`/instructor-panel/courses/${courseId}`));
      },
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  if (query.isLoading)
    return <div className={styles.state}>{t("section.loading")}</div>;
  if (query.isError || !query.data || !section)
    return (
      <ApiErrorState title={t("section.loadError")} description={query.error ? undefined : t("section.notFound")} error={query.error} isRetrying={query.isFetching} onRetry={() => void query.refetch()} />
    );
  const lessons = [...section.lessons].sort((a, b) => a.order - b.order);
  const nextLessonOrder = Math.max(0, ...lessons.map((item) => item.order)) + 1;
  return (
    <section className={styles.page}>
      <CourseBackButton
        onClick={() =>
          navigate(buildPath(`/instructor-panel/courses/${courseId}`))
        }
      >
        {query.data.title}
      </CourseBackButton>
      <header className={styles.header}>
        <div>
          <span>{t("section.eyebrow", { order: section.order })}</span>
          <h1>{section.title}</h1>
          <p>{section.description || t("section.missingDescription")}</p>
        </div>
        {editable && (
          <div className={styles.headerActions}>
            <Button
              danger
              icon={<TrashEmptyIcon />}
              onClick={() => setDeleteSectionOpen(true)}
            >
              {t("section.deleteSection")}
            </Button>
            <Button
              appearance="outline"
              icon={<EditPencil01Icon />}
              onClick={() => {
                sectionForm.setFieldsValue({
                  title: section.title,
                  description: section.description ?? undefined,
                  order: section.order,
                });
                setEditOpen(true);
              }}
            >
              {t("section.edit")}
            </Button>
          </div>
        )}
      </header>
      {!editable && (
        <Alert
          showIcon
          type="info"
          message={t("section.readOnlyTitle")}
          description={t("section.readOnlyDescription")}
        />
      )}
      <div className={styles.lessonHeader}>
        <div>
          <span>{t("section.contentEyebrow")}</span>
          <h2>{t("section.lessonsTitle", { count: lessons.length })}</h2>
        </div>
        {editable && (
          <Button
            appearance="primary"
            className={styles.addButton}
            icon={<AddPlusIcon />}
            onClick={() => {
              lessonForm.setFieldsValue({
                type: LessonType.Video,
                order: nextLessonOrder,
              });
              setLessonOpen(true);
            }}
          >
            {t("section.addLesson")}
          </Button>
        )}
      </div>
      <div className={styles.lessons}>
        <LessonList
          editable={editable}
          lessons={lessons}
          onDelete={setDeleteId}
          onOpen={(lessonId) =>
            navigate(
              buildPath(
                `/instructor-panel/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`,
              ),
            )
          }
        />
      </div>
      <SectionDialogs
        createLessonForm={lessonForm}
        createLessonOpen={lessonOpen}
        createLessonPending={addLesson.isPending}
        deleteLessonOpen={deleteId != null}
        deleteLessonPending={removeLesson.isPending}
        deleteSectionOpen={deleteSectionOpen}
        deleteSectionPending={removeSection.isPending}
        editSectionForm={sectionForm}
        editSectionOpen={editOpen}
        editSectionPending={updateSection.isPending}
        sectionTitle={section.title}
        onCloseCreateLesson={() => setLessonOpen(false)}
        onCloseDeleteLesson={() => setDeleteId(null)}
        onCloseDeleteSection={() => setDeleteSectionOpen(false)}
        onCloseEditSection={() => setEditOpen(false)}
        onCreateLesson={handleAddLesson}
        onDeleteLesson={() => deleteId != null && handleRemoveLesson(deleteId)}
        onDeleteSection={handleRemoveSection}
        onEditSection={handleUpdateSection}
      />
    </section>
  );
};
export default InstructorCourseSectionPage;
