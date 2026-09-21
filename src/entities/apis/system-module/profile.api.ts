import type { UpdateProfileRequest } from "@/entities/dtos";
import type { CurrentUser } from "@/shared/auth";
import type {
  ProfileDashboardResponse,
  ProfileResponse,
  UploadQueuedResponse,
  UserDocumentResponse,
} from "@/entities/viewmodels";
import {
  buildEndpoint,
  createApiRequester,
  systemApiClient,
  type ApiCallOptions,
  type UploadApiCallOptions,
} from "@/shared/api";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/Profile";

export interface UploadUserDocumentInput {
  file: File;
  applicationTypeId: number;
}

export const profileApi = {
  getCurrent: (options?: ApiCallOptions) =>
    request<CurrentUser>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  getDashboard: (options?: ApiCallOptions) =>
    request<ProfileDashboardResponse>({
      method: "GET",
      url: `${path}/dashboard`,
      signal: options?.signal,
    }),
  update: (payload: UpdateProfileRequest, options?: ApiCallOptions) =>
    request<ProfileResponse>({
      method: "PUT",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  uploadAvatar: (file: File, options?: UploadApiCallOptions) => {
    const data = new FormData();
    data.append("file", file);
    return request<UploadQueuedResponse>({
      method: "PUT",
      url: `${path}/avatar`,
      data,
      signal: options?.signal,
      onUploadProgress: options?.onUploadProgress,
      timeout: options?.timeout,
    });
  },
  deleteUser: (userId: string, options?: ApiCallOptions) =>
    request<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:userId`, { userId }),
      signal: options?.signal,
    }),
  restoreUser: (userId: string, options?: ApiCallOptions) =>
    request<void>({
      method: "PUT",
      url: buildEndpoint(`${path}/:userId/restore`, { userId }),
      signal: options?.signal,
    }),
  uploadDocument: (
    input: UploadUserDocumentInput,
    options?: UploadApiCallOptions,
  ) => {
    const data = new FormData();
    data.append("file", input.file);
    data.append("applicationTypeId", String(input.applicationTypeId));
    return request<UploadQueuedResponse>({
      method: "POST",
      url: `${path}/document`,
      data,
      signal: options?.signal,
      onUploadProgress: options?.onUploadProgress,
      timeout: options?.timeout,
    });
  },
  getMyDocuments: (options?: ApiCallOptions) =>
    request<UserDocumentResponse[]>({
      method: "GET",
      url: `${path}/documents`,
      signal: options?.signal,
    }),
  deleteDocument: (id: number, options?: ApiCallOptions) =>
    request<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/document/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
