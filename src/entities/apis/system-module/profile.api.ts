import type { UpdateProfileRequest } from "@/entities/dtos/update-profile-request";
import type { CurrentUser } from "@/shared/auth/types";
import type { ProfileDashboardResponse } from "@/entities/viewmodels/profile-dashboard-response";
import type { ProfileResponse } from "@/entities/viewmodels/profile-response";
import type { UploadQueuedResponse } from "@/entities/viewmodels/upload-queued-response";
import type { UserDocumentResponse } from "@/entities/viewmodels/user-document-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import { type ApiCallOptions, type UploadApiCallOptions } from "@/shared/api/options";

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
