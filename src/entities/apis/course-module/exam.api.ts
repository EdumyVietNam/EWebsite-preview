import type { ChangeStatusRequest } from "@/entities/dtos/change-status-request";
import type { CreateExamRequest } from "@/entities/dtos/create-exam-request";
import type { SubmitExamRequest } from "@/entities/dtos/submit-exam-request";
import type { UpdateExamRequest } from "@/entities/dtos/update-exam-request";
import type { ExamEnrollment } from "@/entities/models/examEnrollment.type";
import type { ExamPaperResponse } from "@/entities/viewmodels/exam-paper-response";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import type { OwnExamResponse } from "@/entities/viewmodels/own-exam-response";
import type { ExamResultResponse } from "@/entities/viewmodels/exam-result-response";
import type { QuestionImportResponse } from "@/entities/viewmodels/question-import-response";
import type { WordQuestionImportResponse } from "@/entities/viewmodels/word-question-import-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import { type ApiCallOptions, type UploadApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const courseRequest = createApiRequester(courseApiClient);
const path = "/api/v2/Exam";

export interface ImportWordQuestionsInput {
  examId: number;
  file: File;
}

const fileForm = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return formData;
};

export const examApi = {
  create: (payload: CreateExamRequest, options?: ApiCallOptions) =>
    courseRequest<ExamResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  addToCart: (examId: number, options?: ApiCallOptions) =>
    courseRequest<ExamEnrollment>({
      method: "POST",
      url: buildEndpoint(`${path}/AddToCart/:examId`, { examId }),
      signal: options?.signal,
    }),
  downloadTemplate: (options?: ApiCallOptions) =>
    courseRequest<Blob>({
      method: "GET",
      url: `${path}/DownloadTemplate`,
      responseType: "blob",
      signal: options?.signal,
    }),
  getActive: (options?: ApiCallOptions) =>
    courseRequest<ExamResponse[]>({
      method: "GET",
      url: `${path}/GetActive`,
      signal: options?.signal,
    }),
  importQuestions: (file: File, options?: UploadApiCallOptions) =>
    courseRequest<QuestionImportResponse>({
      method: "POST",
      url: `${path}/ImportQuestions`,
      data: fileForm(file),
      signal: options?.signal,
      onUploadProgress: options?.onUploadProgress,
      timeout: options?.timeout,
    }),
  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<ExamResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),
  // Keep the backend's "Instuctor" spelling in the URL.
  instructorPagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<ExamResponse>>({
      method: "POST",
      url: `${path}/InstuctorPagination`,
      data: payload,
      signal: options?.signal,
    }),
  ownExamsPagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    courseRequest<PagingResponse<OwnExamResponse>>({
      method: "POST",
      url: `${path}/OwnExamsPagination`,
      data: payload,
      signal: options?.signal,
    }),
  createPaper: (
    examId: number,
    count?: number | null,
    options?: ApiCallOptions,
  ) =>
    courseRequest<ExamPaperResponse>({
      method: "POST",
      url: buildEndpoint(`${path}/CreatePaper/:examId`, { examId }),
      params: { count },
      signal: options?.signal,
    }),
  submit: (
    attemptId: number,
    payload: SubmitExamRequest,
    options?: ApiCallOptions,
  ) =>
    courseRequest<ExamResultResponse>({
      method: "POST",
      url: buildEndpoint(`${path}/SubmitExam/:attemptId`, { attemptId }),
      data: payload,
      signal: options?.signal,
    }),
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  update: (id: number, payload: UpdateExamRequest, options?: ApiCallOptions) =>
    courseRequest<ExamResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),
  changeStatus: (payload: ChangeStatusRequest, options?: ApiCallOptions) =>
    courseRequest<ExamResponse>({
      method: "PUT",
      url: `${path}/ChangeStatus`,
      data: payload,
      signal: options?.signal,
    }),
  disable: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "PUT",
      url: buildEndpoint(`${path}/Disable/:id`, { id }),
      signal: options?.signal,
    }),
  downloadDocxTemplate: (options?: ApiCallOptions) =>
    courseRequest<Blob>({
      method: "GET",
      url: `${path}/DownloadDocxTemplate`,
      responseType: "blob",
      signal: options?.signal,
    }),
  importQuestionsFromWord: (
    input: ImportWordQuestionsInput,
    options?: UploadApiCallOptions,
  ) =>
    courseRequest<WordQuestionImportResponse>({
      method: "POST",
      url: buildEndpoint(`${path}/ImportQuestionFromWordTemplate/:examId`, {
        examId: input.examId,
      }),
      data: fileForm(input.file),
      signal: options?.signal,
      onUploadProgress: options?.onUploadProgress,
      timeout: options?.timeout,
    }),
} as const;
