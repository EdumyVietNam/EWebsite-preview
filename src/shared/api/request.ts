import type { AxiosInstance, AxiosRequestConfig } from "axios";
import { i18n } from "@/shared/lib/i18n/config";
import type { ApiResponse } from "@/shared/types/api-response";
import { ApiError, getApiError } from "./api-error";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object";

const isApiResponse = (value: unknown): value is ApiResponse<unknown> =>
  isRecord(value) &&
  typeof value.success === "boolean" &&
  typeof value.error === "string" &&
  "data" in value;

const unwrapResponse = <T>(data: unknown, status: number): T => {
  if (status === 204 || data === "" || data === undefined) {
    return undefined as T;
  }

  if (!isApiResponse(data)) return data as T;

  if (!data.success) {
    throw new ApiError({
      details: data.data,
      kind: status === 401 ? "unauthorized" : "unknown",
      message: data.error || i18n.t("errors.requestFailed"),
      status,
    });
  }

  // Only unwrap the global backend envelope. Anonymous nested success/data
  // payloads are part of T and must remain intact.
  return data.data as T;
};

export const request = async <T, TData = unknown>(
  client: AxiosInstance,
  config: AxiosRequestConfig<TData>,
): Promise<T> => {
  try {
    const response = await client.request<unknown>({ ...config });
    return unwrapResponse<T>(response.data, response.status);
  } catch (error) {
    throw getApiError(error);
  }
};

export const createApiRequester =
  (client: AxiosInstance) =>
  <T, TData = unknown>(config: AxiosRequestConfig<TData>) =>
    request<T, TData>(client, config);
