import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { ChangeStatusRequest } from '@/entities/dtos/change-status-request'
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
  readiness: (id: number, enabled = true) => queryOptions({
    queryKey: courseQueryKeys.examReadiness(id),
    queryFn: ({ signal }) => examApi.readiness(id, { signal }),
    enabled: id > 0 && enabled,
  }),
  /**
   * Creates the exam paper through a query (not a mutation) so every mount,
   * StrictMode remount and retry shares a single underlying request by key.
   * The backend is not idempotent — each POST spawns a new attempt — so a
   * manual module-level guard was replaced by this key-based dedupe after it
   * leaked and blocked paper creation with no request in flight.
   * Leaving the page without submitting deletes the attempt (see the take
   * page abandon flow), so no resume cache is kept: a fresh mount always
   * means a fresh attempt.
   */
  paper: (examId: number, viewerId: string | null = null) =>
    queryOptions({
      queryKey: courseQueryKeys.examPaper(examId, viewerId),
      queryFn: async ({ signal }) => {
        const paper = await examApi.createPaper(examId, { signal })
        const next: CachedExamPaper = { attemptId: paper.attemptId, paper }
        return next
      },
      enabled: examId > 0,
      staleTime: Infinity,
      retry: 1,
    }),
  ownExamsPagination: (params: PagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.ownExamList(request),
      queryFn: ({ signal }) => examApi.ownExamsPagination(request, { signal }),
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
      mutationFn: ({ examId }: CreateExamPaperVariables) => examApi.createPaper(examId),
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
