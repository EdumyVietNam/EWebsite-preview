import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ChangeStatusRequest } from '@/entities/dtos/change-status-request'
import type { CoursePagingRequest } from '@/entities/dtos/course-paging-request'
import type { CreateCourseRequest } from '@/entities/dtos/create-course-request'
import type { UpdateCourseRequest } from '@/entities/dtos/update-course-request'
import {
  courseApi,
  type UploadCourseDocumentInput,
  type UploadCourseThumbnailInput,
  type UploadCourseVideoInput,
} from '@/entities/apis/course-module/course.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import { invalidateKeys, type UploadMutationVariables } from '@/entities/queries/shared'

export const courseQueryOptions = {
  getActive: () =>
    queryOptions({
      queryKey: courseQueryKeys.activeCourses(),
      queryFn: ({ signal }) => courseApi.getActive({ signal }),
    }),
  pagination: (params: CoursePagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.courseList(request),
      queryFn: ({ signal }) => courseApi.pagination(request, { signal }),
    })
  },
  instructorPagination: (params: CoursePagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.instructorCourseList(request),
      queryFn: ({ signal }) => courseApi.instructorPagination(request, { signal }),
    })
  },
  ownCoursesPagination: (params: CoursePagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.ownCourseList(request),
      queryFn: ({ signal }) => courseApi.ownCoursesPagination(request, { signal }),
    })
  },
  getById: (id: number, viewerId: string | null = null) =>
    queryOptions({
      queryKey: courseQueryKeys.courseDetailForViewer(id, viewerId),
      queryFn: ({ signal }) => courseApi.getById(id, { signal }),
      enabled: id > 0,
    }),
  getInstructorById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.instructorCourseDetail(id),
      queryFn: ({ signal }) => courseApi.getInstructorById(id, { signal }),
      enabled: id > 0,
    }),
  getReadiness: (id: number, enabled = true) =>
    queryOptions({
      queryKey: courseQueryKeys.courseReadiness(id),
      queryFn: ({ signal }) => courseApi.getReadiness(id, { signal }),
      enabled: enabled && id > 0,
    }),
  reviewPagination: (params: CoursePagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.adminCourseReviewList(request),
      queryFn: ({ signal }) => courseApi.reviewPagination(request, { signal }),
    })
  },
  getReviewById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.adminCourseReviewDetail(id),
      queryFn: ({ signal }) => courseApi.getReviewById(id, { signal }),
      enabled: id > 0,
    }),
  creators: (params: Readonly<{ keyword?: string | null; take?: number | null }> = {}) => {
    const request = { keyword: params.keyword ?? null, take: params.take ?? null }
    return queryOptions({
      queryKey: courseQueryKeys.adminCourseCreators(request),
      queryFn: ({ signal }) => courseApi.getCreators(request, { signal }),
      retry: false,
    })
  },
} as const

export const courseMutationOptions = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.create(),
      mutationFn: (payload: CreateCourseRequest) => courseApi.create(payload),
      onSuccess: async () => invalidateKeys(queryClient, courseQueryKeys.courses()),
    }),
  addToCart: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.addToCart(),
      mutationFn: (courseId: number) => courseApi.addToCart(courseId),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.enrollments(), systemQueryKeys.profileDashboard()),
    }),
  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.delete(),
      mutationFn: (id: number) => courseApi.delete(id),
      onSuccess: async (_, id) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courses(),
          courseQueryKeys.courseDetail(id),
        ),
    }),
  disable: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.disable(),
      mutationFn: (id: number) => courseApi.disable(id),
      onSuccess: async (_, id) =>
        invalidateKeys(queryClient, courseQueryKeys.courses(), courseQueryKeys.courseDetail(id)),
    }),
  update: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.update(),
      mutationFn: (payload: UpdateCourseRequest) => courseApi.update(payload),
      onSuccess: async (_, payload) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courses(),
          courseQueryKeys.courseDetail(payload.id),
        ),
    }),
  changeStatus: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.changeStatus(),
      mutationFn: (payload: ChangeStatusRequest) => courseApi.changeStatus(payload),
      onSuccess: async (_, payload) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courses(),
          courseQueryKeys.courseDetail(payload.id),
        ),
    }),
  approve: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.approve(),
      mutationFn: (id: number) => courseApi.approve(id),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.adminCourseReviewLists()),
    }),
  reject: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.reject(),
      mutationFn: ({ id, note }: { id: number; note: string }) =>
        courseApi.reject(id, note),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.adminCourseReviewLists()),
    }),
  setActivation: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.setActivation(),
      mutationFn: ({ id, active }: { id: number; active: boolean }) =>
        courseApi.setActivation(id, active),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.adminCourseReviewLists()),
    }),
  uploadVideo: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.uploadVideo(),
      mutationFn: ({ signal, onUploadProgress, ...input }: UploadMutationVariables<UploadCourseVideoInput>) =>
        courseApi.uploadVideo(input, { signal, onUploadProgress }),
      onSuccess: async (_, input) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courses(),
          courseQueryKeys.lessonDetail(input.lessonId),
        ),
    }),
  uploadThumbnail: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.uploadThumbnail(),
      mutationFn: ({ signal, onUploadProgress, ...input }: UploadMutationVariables<UploadCourseThumbnailInput>) =>
        courseApi.uploadThumbnail(input, { signal, onUploadProgress }),
      onSuccess: async (_, input) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courses(),
          courseQueryKeys.courseDetail(input.id),
        ),
    }),
  uploadDocument: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.uploadDocument(),
      mutationFn: ({ signal, onUploadProgress, ...input }: UploadMutationVariables<UploadCourseDocumentInput>) =>
        courseApi.uploadDocument(input, { signal, onUploadProgress }),
      onSuccess: async (_, input) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.courses(),
          courseQueryKeys.lessonDetail(input.lessonId),
        ),
    }),
} as const
