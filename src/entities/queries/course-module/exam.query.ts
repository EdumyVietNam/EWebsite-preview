import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ChangeStatusRequest } from '@/entities/dtos/change-status-request'
import type { CreateExamPaperRequest } from '@/entities/dtos/create-exam-paper-request'
import type { CreateExamRequest } from '@/entities/dtos/create-exam-request'
import type { SubmitExamRequest } from '@/entities/dtos/submit-exam-request'
import type { UpdateExamRequest } from '@/entities/dtos/update-exam-request'
import type { ExamPaperResponse } from '@/entities/viewmodels/exam-paper-response'
import { examApi, type ImportWordQuestionsInput } from '@/entities/apis/course-module/exam.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'
import type { PagingRequest } from '@/shared/types/paging-request'
import type { ExamPagingRequest } from '@/entities/dtos/exam-paging-request'
import {
  invalidateKeys,
  type AttemptPayload,
  type FileUploadMutationVariables,
  type IdPayload,
  type UploadMutationVariables,
} from '@/entities/queries/shared'

export interface CreateExamPaperVariables {
  examId: number
  payload?: CreateExamPaperRequest
}

export interface CachedExamPaper {
  attemptId: number
  paper: ExamPaperResponse
}

export const examQueryOptions = {
  getById: (id: number, viewerId: string | null = null) => queryOptions({
    queryKey: courseQueryKeys.examDetailForViewer(id, viewerId),
    queryFn: ({ signal }) => examApi.getById(id, { signal }),
    enabled: id > 0,
  }),
  getActive: () =>
    queryOptions({
      queryKey: courseQueryKeys.activeExams(),
      queryFn: ({ signal }) => examApi.getActive({ signal }),
    }),
  pagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.examList(request),
      queryFn: ({ signal }) => examApi.pagination(request, { signal }),
    })
  },
  instructorPagination: (params: ExamPagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.instructorExamList(request),
      queryFn: ({ signal }) => examApi.instructorPagination(request, { signal }),
    })
  },
  instructorDetail: (id: number) => queryOptions({
    queryKey: courseQueryKeys.instructorExamDetail(id),
    queryFn: ({ signal }) => examApi.getInstructorById(id, { signal }),
    enabled: id > 0,
  }),
  byCourse: (courseId: number) => queryOptions({
    queryKey: courseQueryKeys.examByCourse(courseId),
    queryFn: ({ signal }) => examApi.getByCourse(courseId, { signal }),
    enabled: courseId > 0,
    retry: false,
  }),
  readiness: (id: number, enabled = true) => queryOptions({
    queryKey: courseQueryKeys.examReadiness(id),
    queryFn: ({ signal }) => examApi.readiness(id, { signal }),
    enabled: id > 0 && enabled,
  }),
  /**
   * Creates or resumes the exam paper through a query (not a mutation) so
   * every mount, StrictMode remount and retry shares a single underlying
   * request by key.
   * Backend contract (CourseManagementModule ExamController.CreatePaper):
   * IsNew null/true (Start) always spawns a new attempt and keeps old opens
   * resumable; IsNew false + AttemptId (Continue from history) resumes the
   * exact attempt, auto-submits it and returns 410 when expired.
   * History Pagination settles expired opens on read and keeps max 20
   * records per user/exam, so a second history read may flip Chua nop to
   * Da nop. Leaving take without submitting only saves a draft
   * (PUT ExamAttempt/:id/answers) and drops this cache so re-entry refetches.
   */
  paper: (examId: number, viewerId: string | null = null, attemptId?: number | null) =>
    queryOptions({
      queryKey: courseQueryKeys.examPaper(examId, viewerId, attemptId ?? null),
      queryFn: async ({ signal }) => {
        const resumeId = typeof attemptId === 'number' && attemptId > 0 ? attemptId : null
        const payload: CreateExamPaperRequest | undefined =
          resumeId !== null ? { isNew: false, attemptId: resumeId } : { isNew: true }
        const paper = await examApi.createPaper(examId, payload, { signal })
        const next: CachedExamPaper = { attemptId: paper.attemptId, paper }
        return next
      },
      enabled: examId > 0,
      staleTime: Infinity,
      // No auto-retry: Start POSTs are not idempotent (each spawns a new
      // attempt) and a Continue 410 already auto-submitted, so a retry would
      // flip it into a 400 already-submitted. Manual retry via ApiErrorState.
      retry: false,
    }),
  ownExamsPagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.ownExamList(request),
      queryFn: ({ signal }) => examApi.ownExamsPagination(request, { signal }),
    })
  },
  reviewPagination: (params: ExamPagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.adminExamReviewList(request),
      queryFn: ({ signal }) => examApi.reviewPagination(request, { signal }),
    })
  },
  getReviewById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.adminExamReviewDetail(id),
      queryFn: ({ signal }) => examApi.getReviewById(id, { signal }),
      enabled: id > 0,
    }),
  creators: (params: Readonly<{ keyword?: string | null; take?: number | null }> = {}) => {
    const request = { keyword: params.keyword ?? null, take: params.take ?? null }
    return queryOptions({
      queryKey: courseQueryKeys.adminExamCreators(request),
      queryFn: ({ signal }) => examApi.getCreators(request, { signal }),
    })
  },
} as const

export const examMutationOptions = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.create(),
      mutationFn: (payload: CreateExamRequest) => examApi.create(payload),
      onSuccess: async () => invalidateKeys(queryClient, courseQueryKeys.exams()),
    }),
  addToCart: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.addToCart(),
      mutationFn: (examId: number) => examApi.addToCart(examId),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.enrollments(), systemQueryKeys.profileDashboard()),
    }),
  downloadTemplate: () =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.downloadTemplate(),
      mutationFn: () => examApi.downloadTemplate(),
    }),
  importQuestions: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.importQuestions(),
      mutationFn: ({ file, signal, onUploadProgress }: FileUploadMutationVariables) =>
        examApi.importQuestions(file, { signal, onUploadProgress }),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.questions(), courseQueryKeys.exams()),
    }),
  createPaper: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.createPaper(),
      mutationFn: ({ examId, payload }: CreateExamPaperVariables) => examApi.createPaper(examId, payload),
      // Count is a lifetime total over every row ever created, so it only
      // grows on Start (Continue reuses). Submit/settle/cap-trim never change
      // it. Invalidate broadly since the examId is not in the variables.
      onSuccess: async () => invalidateKeys(queryClient, courseQueryKeys.examAttempts()),
    }),
  submit: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.submit(),
      mutationFn: ({ attemptId, payload }: AttemptPayload<SubmitExamRequest>) => examApi.submit(attemptId, payload),
      onSuccess: async (_, { attemptId }) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.examAttempts(),
          courseQueryKeys.examAttemptDetail(attemptId),
          courseQueryKeys.certificates(),
          courseQueryKeys.courseProgresses(),
        ),
    }),
  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.delete(),
      mutationFn: (id: number) => examApi.delete(id),
      onSuccess: async (_, id) =>
        invalidateKeys(queryClient, courseQueryKeys.exams(), courseQueryKeys.examDetail(id)),
    }),
  update: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.update(),
      mutationFn: ({ id, payload }: IdPayload<UpdateExamRequest>) => examApi.update(id, payload),
      onSuccess: async (_, { id }) =>
        invalidateKeys(queryClient, courseQueryKeys.exams(), courseQueryKeys.examDetail(id)),
    }),
  changeStatus: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.changeStatus(),
      mutationFn: (payload: ChangeStatusRequest) => examApi.changeStatus(payload),
      onSuccess: async (_, payload) =>
        invalidateKeys(queryClient, courseQueryKeys.exams(), courseQueryKeys.examDetail(payload.id)),
    }),
  approve: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.approve(),
      mutationFn: (id: number) => examApi.approve(id),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.adminExamReviewLists()),
    }),
  reject: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.reject(),
      mutationFn: ({ id, note }: { id: number; note: string }) =>
        examApi.reject(id, note),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.adminExamReviewLists()),
    }),
  setActivation: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.setActivation(),
      mutationFn: ({ id, active }: { id: number; active: boolean }) =>
        examApi.setActivation(id, active),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.adminExamReviewLists()),
    }),
  disable: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.disable(),
      mutationFn: (id: number) => examApi.disable(id),
      onSuccess: async (_, id) =>
        invalidateKeys(queryClient, courseQueryKeys.exams(), courseQueryKeys.examDetail(id)),
    }),
  downloadDocxTemplate: () =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.downloadDocxTemplate(),
      mutationFn: () => examApi.downloadDocxTemplate(),
    }),
  importQuestionsFromWord: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.exams.importQuestionsFromWord(),
      mutationFn: ({ signal, onUploadProgress, ...input }: UploadMutationVariables<ImportWordQuestionsInput>) =>
        examApi.importQuestionsFromWord(input, { signal, onUploadProgress }),
      onSuccess: async (_, input) =>
        invalidateKeys(
          queryClient,
          courseQueryKeys.questions(),
          courseQueryKeys.examDetail(input.examId),
        ),
    }),
} as const
