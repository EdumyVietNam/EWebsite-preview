import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { CreateQuestionRequest } from '@/entities/dtos/create-question-request'
import type { CreateUpdateQuestionRequest } from '@/entities/dtos/create-update-question-request'
import type { QuestionPagingRequest } from '@/entities/dtos/question-paging-request'
import type { UpdateQuestionRequest } from '@/entities/dtos/update-question-request'
import { questionApi } from '@/entities/apis/course-module/question.api'
import { courseMutationKeys } from '@/shared/api/query-keys/course-mutation-keys'
import { courseQueryKeys } from '@/shared/api/query-keys/course-query-keys'
import { invalidateKeys, type IdPayload } from '@/entities/queries/shared'

export const questionQueryOptions = {
  getActive: () => queryOptions({
    queryKey: courseQueryKeys.activeQuestions(),
    queryFn: ({ signal }) => questionApi.getActive({ signal }),
  }),
  pagination: (params: QuestionPagingRequest) => {
    const request = { ...params }
    return queryOptions({
      queryKey: courseQueryKeys.questionList(request),
      queryFn: ({ signal }) => questionApi.pagination(request, { signal }),
    })
  },
  getById: (id: number) => queryOptions({
    queryKey: courseQueryKeys.questionDetail(id),
    queryFn: ({ signal }) => questionApi.getById(id, { signal }),
    enabled: id > 0,
  }),
} as const

const invalidateQuestions = (queryClient: QueryClient) =>
  invalidateKeys(queryClient, courseQueryKeys.questions(), courseQueryKeys.exams())

export const questionMutationOptions = {
  create: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.questions.create(),
    mutationFn: (payload: CreateQuestionRequest) => questionApi.create(payload),
    onSuccess: async () => invalidateQuestions(queryClient),
  }),
  createOrUpdate: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.questions.createOrUpdate(),
    mutationFn: (payload: CreateUpdateQuestionRequest) => questionApi.createOrUpdate(payload),
    onSuccess: async () => invalidateQuestions(queryClient),
  }),
  update: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.questions.update(),
    mutationFn: ({ id, payload }: IdPayload<UpdateQuestionRequest>) => questionApi.update(id, payload),
    onSuccess: async (_, { id }) => invalidateKeys(queryClient, courseQueryKeys.questions(), courseQueryKeys.questionDetail(id), courseQueryKeys.exams()),
  }),
  delete: (queryClient: QueryClient) => mutationOptions({
    mutationKey: courseMutationKeys.questions.delete(),
    mutationFn: (id: number) => questionApi.delete(id),
    onSuccess: async (_, id) => invalidateKeys(queryClient, courseQueryKeys.questions(), courseQueryKeys.questionDetail(id), courseQueryKeys.exams()),
  }),
} as const
