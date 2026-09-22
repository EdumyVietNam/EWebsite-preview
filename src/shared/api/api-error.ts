import axios, { type AxiosError } from "axios";
import { i18n } from "@/shared/lib/i18n/config";

export type ApiErrorKind =
  | "validation"
  | "unauthorized"
  | "forbidden"
  | "not-found"
  | "conflict"
  | "rate-limit"
  | "timeout"
  | "network"
  | "cancelled"
  | "server"
  | "unknown";

interface ApiErrorOptions {
  cause?: unknown;
  code?: string;
  details?: unknown;
  fieldErrors?: Record<string, string[]>;
  kind: ApiErrorKind;
  message: string;
  requestId?: string;
  status?: number;
}

export class ApiError extends Error {
  readonly code?: string;
  readonly details?: unknown;
  readonly fieldErrors?: Record<string, string[]>;
  readonly kind: ApiErrorKind;
  readonly requestId?: string;
  readonly status?: number;

  constructor(options: ApiErrorOptions) {
    super(options.message, { cause: options.cause });
    this.name = "ApiError";
    this.kind = options.kind;
    this.code = options.code;
    this.details = options.details;
    this.fieldErrors = options.fieldErrors;
    this.requestId = options.requestId;
    this.status = options.status;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object";

const getEnvelopeData = (data: unknown) =>
  isRecord(data) && "data" in data ? data.data : undefined;

const getErrorDetails = (data: unknown) => {
  const envelopeData = getEnvelopeData(data);
  return isRecord(envelopeData)
    ? envelopeData
    : isRecord(data)
      ? data
      : undefined;
};

const getResponseMessage = (data: unknown) => {
  if (typeof data === "string" && data.trim()) return data;
  if (!isRecord(data)) return undefined;

  for (const key of ["error", "message", "detail", "title"] as const) {
    const message = data[key];
    if (typeof message === "string" && message.trim()) return message;
  }

  return undefined;
};

const getFieldErrors = (details: Record<string, unknown> | undefined) => {
  if (!details || !isRecord(details.errors)) return undefined;

  const entries = Object.entries(details.errors).flatMap(([field, errors]) => {
    if (!Array.isArray(errors)) return [];

    const messages = errors.filter(
      (message): message is string => typeof message === "string",
    );

    return messages.length > 0 ? [[field, messages] as const] : [];
  });

  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
};

const getKind = (
  error: AxiosError,
  status: number | undefined,
): ApiErrorKind => {
  if (axios.isCancel(error) || error.code === "ERR_CANCELED")
    return "cancelled";
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "timeout";
  }
  if (!error.response) return "network";
  if (status === 400 || status === 422) return "validation";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 409) return "conflict";
  if (status === 429) return "rate-limit";
  if (status && status >= 500) return "server";
  return "unknown";
};

const getDefaultMessage = (kind: ApiErrorKind) => {
  switch (kind) {
    case "cancelled":
      return i18n.t("errors.cancelled");
    case "timeout":
      return i18n.t("errors.timeout");
    case "network":
      return i18n.t("errors.network");
    case "unauthorized":
      return i18n.t("errors.unauthorized");
    case "forbidden":
      return i18n.t("errors.forbidden");
    case "not-found":
      return i18n.t("errors.notFound");
    case "conflict":
      return i18n.t("errors.conflict");
    case "rate-limit":
      return i18n.t("errors.rateLimit");
    case "server":
      return i18n.t("errors.server");
    case "validation":
      return i18n.t("errors.validation");
    default:
      return i18n.t("errors.unknown");
  }
};

const getRequestId = (error: AxiosError) => {
  const headers = error.response?.headers;
  const value = headers?.["x-request-id"] ?? headers?.["x-correlation-id"];

  return typeof value === "string" && value ? value : undefined;
};

export const getApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;

  if (!axios.isAxiosError(error)) {
    return new ApiError({
      cause: error,
      kind: "unknown",
      message:
        error instanceof Error ? error.message : i18n.t("errors.unknown"),
    });
  }

  const data = error.response?.data;
  const details = getErrorDetails(data);
  const fieldErrors = getFieldErrors(details);
  const status = error.response?.status;
  const kind = getKind(error, status);
  const backendCode = details?.code;

  return new ApiError({
    cause: error,
    code:
      typeof backendCode === "string" ? backendCode : error.code || undefined,
    details: details?.details ?? details,
    fieldErrors,
    kind,
    message:
      getResponseMessage(data) ??
      getResponseMessage(details) ??
      getDefaultMessage(kind),
    requestId: getRequestId(error),
    status,
  });
};
