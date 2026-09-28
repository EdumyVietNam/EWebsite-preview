import { useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { lessonQueryOptions } from "@/entities/queries/course-module/lesson.query";
import {
  courseProgressMutationOptions,
  courseProgressQueryOptions,
} from "@/entities/queries/course-module/course-progress.query";
import type { LessonResponse } from "@/entities/viewmodels/lesson-response";
import { getApiError } from "@/shared/api/api-error";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { toast } from "@/shared/ui/toast/toast-store";
import { useAuthStore } from "@/shared/stores/auth";

export interface SelectedLesson {
  sectionId: number;
  lesson: LessonResponse;
}

export const useCourseLearn = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.courses,
  });
  const queryClient = useQueryClient();
  const { id } = useParams();
  const courseId = Number(id);
  const validId = Number.isInteger(courseId) && courseId > 0 ? courseId : 0;
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUserId = useAuthStore((state) => state.currentUser?.id ?? null);

  const courseQuery = useQuery(courseQueryOptions.getById(validId, currentUserId));
  const progressQuery = useQuery({
    ...courseProgressQueryOptions.getByCourse(validId),
    retry: false,
  });
  const completeSectionMutation = useMutation(
    courseProgressMutationOptions.completeSection(queryClient),
  );

  const sections = useMemo(
    () =>
      [...(courseQuery.data?.sections ?? [])].sort(
        (left, right) => left.order - right.order,
      ),
    [courseQuery.data],
  );

  const selected = useMemo<SelectedLesson | null>(() => {
    if (sections.length === 0) return null;
    const sectionId = Number(searchParams.get("sectionId"));
    const lessonId = Number(searchParams.get("lessonId"));
    const section = sections.find((item) => item.id === sectionId) ?? sections[0];
    const lessons = [...(section.lessons ?? [])].sort(
      (left, right) => left.order - right.order,
    );
    if (lessons.length === 0) return null;
    const lesson =
      lessons.find((item) => item.id === lessonId) ?? lessons[0];
    return { sectionId: section.id, lesson };
  }, [sections, searchParams]);

  // Chỉ tải nội dung riêng của bài sau khi xác nhận ghi danh và ID thuộc khóa học.
  const lessonQuery = useQuery({
    ...lessonQueryOptions.getById(selected?.lesson.id ?? 0),
    enabled: progressQuery.isSuccess && selected !== null,
    retry: false,
  });
  const lesson =
    selected !== null && lessonQuery.data?.id === selected.lesson.id &&
    lessonQuery.data?.sectionId === selected.sectionId
      ? lessonQuery.data
      : null;

  const orderedLessons = useMemo(
    () => sections.flatMap((section) =>
      [...(section.lessons ?? [])]
        .sort((left, right) => left.order - right.order)
        .map((item) => ({ sectionId: section.id, lessonId: item.id }))),
    [sections],
  );
  const selectedIndex = orderedLessons.findIndex((item) =>
    item.sectionId === selected?.sectionId && item.lessonId === selected.lesson.id);
  const previousLesson = selectedIndex > 0 ? orderedLessons[selectedIndex - 1] : null;
  const nextLesson = selectedIndex >= 0 ? orderedLessons[selectedIndex + 1] ?? null : null;

  const selectLesson = (sectionId: number, lessonId: number) => {
    setSearchParams(
      { sectionId: String(sectionId), lessonId: String(lessonId) },
      { replace: false },
    );
  };

  const refetchProgress = progressQuery.refetch;
  const completedSectionIds = useMemo(
    () => new Set(progressQuery.data?.completedSectionIds ?? []),
    [progressQuery.data],
  );

  const completeSection = (sectionId: number) => {
    if (validId === 0 || completeSectionMutation.isPending) return;
    completeSectionMutation.mutate(
      { courseId: validId, sectionId },
      {
        // Factory đã invalidate key progress; refetch tường minh thêm một
        // lượt để header chắc chắn đọc số liệu mới nhất sau success.
        onSuccess: async () => {
          toast.success(t("learn.sectionCompleted"));
          await refetchProgress();
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  const selectedSection = useMemo(
    () =>
      selected === null
        ? null
        : (sections.find((item) => item.id === selected.sectionId) ?? null),
    [sections, selected],
  );

  return {
    courseId: validId,
    course: courseQuery.data ?? null,
    isPending: courseQuery.isPending,
    isCourseError: courseQuery.isError,
    courseError: courseQuery.error,
    isCourseFetching: courseQuery.isFetching,
    refetchCourse: courseQuery.refetch,
    progress: progressQuery.data ?? null,
    isProgressPending: progressQuery.isPending,
    isProgressError: progressQuery.isError,
    progressError: progressQuery.error,
    isProgressFetching: progressQuery.isFetching,
    refetchProgress,
    sections,
    selected,
    lesson,
    isLessonPending: lessonQuery.isPending,
    isLessonError: lessonQuery.isError,
    lessonError: lessonQuery.error,
    isLessonFetching: lessonQuery.isFetching,
    refetchLesson: lessonQuery.refetch,
    previousLesson,
    nextLesson,
    selectedSection,
    selectLesson,
    completedSectionIds,
    completeSection,
    isCompleting: completeSectionMutation.isPending,
  };
};
