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
import { Dialog } from "@/shared/components/dialog/dialog";
import { BusinessStatus, GeneralStatus, LessonType } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  AddPlusIcon,
  ChevronRightMDIcon,
  EditPencil01Icon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseBackButton } from "../_components/course-back-button";
import {
  LessonFormFields,
  SectionFormFields,
  type LessonFormValues,
  type SectionFormValues,
} from "../_components/course-form-fields";
import { CourseStatusTag } from "../_components/course-status-tag";
import { LESSON_TYPE_KEYS } from "../lib/course-content-options";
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
      <Alert
        showIcon
        type="error"
        message={t("section.loadError")}
        description={
          query.error
            ? getApiError(query.error).message
            : t("section.notFound")
        }
      />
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
        {lessons.length === 0 ? (
          <div className={styles.state}>
            <strong>{t("section.emptyTitle")}</strong>
            <p>{t("section.emptyDescription")}</p>
          </div>
        ) : (
          lessons.map((lesson) => (
            <div className={styles.lesson} key={lesson.id}>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    buildPath(
                      `/instructor-panel/courses/${courseId}/sections/${sectionId}/lessons/${lesson.id}`,
                    ),
                  )
                }
              >
                <span>{String(lesson.order).padStart(2, "0")}</span>
                <div>
                  <strong>{lesson.title}</strong>
                  <small>
                    {t(
                      lesson.duration
                        ? "section.lessonMeta"
                        : "section.lessonMetaNoDuration",
                      {
                        type: t(
                          `contentTypes.${LESSON_TYPE_KEYS[lesson.type]}`,
                        ),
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
                  onClick={() => setDeleteId(lesson.id)}
                />
              )}
            </div>
          ))
        )}
      </div>
      <Dialog
        open={lessonOpen}
        width={560}
        title={t("section.createLessonDialog.title")}
        okText={t("section.createLessonDialog.confirm")}
        confirmLoading={addLesson.isPending}
        onCancel={() => setLessonOpen(false)}
        onOk={() => lessonForm.submit()}
      >
        <Form<LessonFormValues>
          form={lessonForm}
          layout="vertical"
          onFinish={handleAddLesson}
        >
          <LessonFormFields />
        </Form>
      </Dialog>
      <Dialog
        open={editOpen}
        width={560}
        title={t("section.editDialog.title")}
        okText={t("section.editDialog.confirm")}
        confirmLoading={updateSection.isPending}
        onCancel={() => setEditOpen(false)}
        onOk={() => sectionForm.submit()}
      >
        <Form<SectionFormValues>
          form={sectionForm}
          layout="vertical"
          onFinish={handleUpdateSection}
        >
          <SectionFormFields mode="edit" />
        </Form>
      </Dialog>
      <Dialog
        open={deleteId != null}
        title={t("section.deleteLessonDialog.title")}
        okText={t("section.deleteLessonDialog.confirm")}
        okButtonProps={{ danger: true }}
        confirmLoading={removeLesson.isPending}
        onCancel={() => setDeleteId(null)}
        onOk={() => deleteId != null && handleRemoveLesson(deleteId)}
      >
        {t("section.deleteLessonDialog.description")}
      </Dialog>
      <Dialog
        open={deleteSectionOpen}
        title={t("section.deleteDialog.title")}
        okText={t("section.deleteDialog.confirm")}
        okButtonProps={{ danger: true }}
        confirmLoading={removeSection.isPending}
        onCancel={() => setDeleteSectionOpen(false)}
        onOk={handleRemoveSection}
      >
        {t("section.deleteDialog.description", { title: section.title })}
      </Dialog>
    </section>
  );
};
export default InstructorCourseSectionPage;
