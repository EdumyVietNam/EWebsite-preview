# Hướng dẫn gọi API

Mục lục

- [1. Tổng quan kiến trúc](#1-tổng-quan-kiến-trúc)
- [2. API Client](#2-api-client)
- [3. Tạo API Service](#3-tạo-api-service)
- [4. Type Safety](#4-type-safety)
- [5. React Query Integration](#5-react-query-integration)
- [6. Error Handling](#6-error-handling)
- [7. Authentication](#7-authentication)
- [8. Các patterns phổ biến](#8-các-patterns-phổ-biến)
- [9. Best Practices](#9-best-practices)

---

## 1. Tổng quan kiến trúc

### 1.1 Kiến trúc layered

```
src/
├── shared/
│   ├── api/              # Infrastructure: Axios clients, interceptors, error handling
│   ├── config/           # Base URLs, timeout từ env vars
│   ├── types/            # ApiResponse, PagingRequest, PagingResponse
│   └── stores/           # Auth store (token storage)
├── entities/
│   ├── apis/             # API services (39 files, theo từng controller)
│   ├── queries/          # React Query options (query + mutation)
│   ├── dtos/             # Request/Response types (61 files)
│   └── viewmodels/       # Response view model types
├── features/             # User-facing screens và use cases
└── app/
    └── providers/        # QueryProvider, AuthSessionProvider
```

### 1.2 Microservice architecture

Dự án sử dụng 4 microservice riêng biệt:

| Module      | Base URL (env var)          | Default                                              |
| ----------- | --------------------------- | ---------------------------------------------------- |
| **auth**    | `VITE_AUTH_API_BASE_URL`    | `/authen-module`                                     |
| **payment** | `VITE_PAYMENT_API_BASE_URL` | `https://production.nhathungdev.site/payment-module` |
| **system**  | `VITE_SYSTEM_API_BASE_URL`  | `https://production.nhathungdev.site/system-module`  |
| **course**  | `VITE_COURSE_API_BASE_URL`  | `https://production.nhathungdev.site/course-module`  |

### 1.3 Request/Response flow

```
Component
  → useQuery/useMutation
    → Query Options (queryFn/mutationFn)
      → API Service (courseApi.getById, authApi.login, ...)
        → createApiRequester (typed request function)
          → request() (Axios + unwrapResponse)
            → Axios Instance (with interceptors)
              → Backend API

Response flow:
  Backend → ApiResponse<T> envelope → unwrapResponse() → T (raw data) → React Query cache → Component
```

---

## 2. API Client

### 2.1 Axios instances

Mỗi microservice có một Axios instance riêng, được tạo tại `src/shared/api/axios.ts`:

```ts
import axios, { type AxiosInstance } from "axios";
import { appConfig } from "@/shared/config";
import { attachInterceptors } from "./interceptors";

const createApiClient = (baseURL: string): AxiosInstance =>
  attachInterceptors(
    axios.create({
      baseURL,
      timeout: appConfig.api.timeout, // 30s
      withCredentials: false,
      headers: { Accept: "application/json" },
    }),
  );

export const authApiClient = createApiClient(appConfig.api.auth);
export const paymentApiClient = createApiClient(appConfig.api.payment);
export const systemApiClient = createApiClient(appConfig.api.system);
export const courseApiClient = createApiClient(appConfig.api.course);
```

### 2.2 Interceptors

Interceptors tại `src/shared/api/interceptors.ts` xử lý:

**Request interceptor:**

- Gắn `Authorization: Bearer <token>` header
- Gắn `Accept-Language` header (current i18n language)

**Response interceptor:**

- Xử lý 401: refresh token → retry request
- Clear auth state nếu refresh thất bại
- Dispatch event `auth:unauthorized` để clear React Query cache

### 2.3 Axios type augmentation

Dự án mở rộng Axios types tại `src/shared/api/axios-config.d.ts`:

```ts
declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuthFailureHandling?: boolean; // Skip clearing auth state on 401
    skipTokenRefresh?: boolean; // Skip token refresh attempt on 401
    hasRetried?: boolean; // Prevents infinite retry loop
  }
}
```

---

## 3. Tạo API Service

### 3.1 Pattern chuẩn

Mỗi API service nằm trong `src/entities/apis/<module>/` và tuân theo pattern:

```ts
// src/entities/apis/course-module/course.api.ts

import type { CreateCourseRequest } from "@/entities/dtos/create-course-request";
import type { UpdateCourseRequest } from "@/entities/dtos/update-course-request";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { courseApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import type { ApiCallOptions } from "@/shared/api/options";
import type { PagingResponse } from "@/shared/types/paging-response";

// 1. Tạo typed request function
const courseRequest = createApiRequester(courseApiClient);

// 2. Định nghĩa path
const path = "/api/v2/Course";

// 3. Export API object
export const courseApi = {
  // GET list
  getActive: (options?: ApiCallOptions) =>
    courseRequest<CourseResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),

  // GET detail với path param
  getById: (id: number, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),

  // POST create
  create: (payload: CreateCourseRequest, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),

  // PUT update
  update: (payload: UpdateCourseRequest, options?: ApiCallOptions) =>
    courseRequest<CourseResponse>({
      method: "PUT",
      url: `${path}/Update`,
      data: payload,
      signal: options?.signal,
    }),

  // DELETE
  delete: (id: number, options?: ApiCallOptions) =>
    courseRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
```

### 3.2 Các bước tạo API Service mới

**Bước 1: Tạo DTO types**

```
src/entities/dtos/your-entity/
├── create-your-entity-request.ts
└── update-your-entity-request.ts
```

```ts
// src/entities/dtos/your-entity/create-your-entity-request.ts
export interface CreateYourEntityRequest {
  name: string;
  description?: string;
}
```

**Bước 2: Tạo ViewModel types**

```
src/entities/viewmodels/your-entity-response.ts
```

```ts
import type { BaseEntity } from "@/shared/types/base-entity";

export interface YourEntityResponse extends BaseEntity {
  name: string;
  description: string | null;
}
```

**Bước 3: Tạo API service**

```
src/entities/apis/system-module/your-entity.api.ts
```

```ts
import type { CreateYourEntityRequest } from "@/entities/dtos/your-entity/create-your-entity-request";
import type { YourEntityResponse } from "@/entities/viewmodels/your-entity-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { systemApiClient } from "@/shared/api/axios";
import { createApiRequester } from "@/shared/api/request";
import type { ApiCallOptions } from "@/shared/api/options";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/YourEntity";

export const yourEntityApi = {
  getActive: (options?: ApiCallOptions) =>
    request<YourEntityResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),

  pagination: (payload: PagingRequest, options?: ApiCallOptions) =>
    request<PagingResponse<YourEntityResponse>>({
      method: "POST",
      url: `${path}/Pagination`,
      data: payload,
      signal: options?.signal,
    }),

  getById: (id: number, options?: ApiCallOptions) =>
    request<YourEntityResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),

  create: (payload: CreateYourEntityRequest, options?: ApiCallOptions) =>
    request<YourEntityResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),

  update: (
    id: number,
    payload: CreateYourEntityRequest,
    options?: ApiCallOptions,
  ) =>
    request<YourEntityResponse>({
      method: "PUT",
      url: buildEndpoint(`${path}/:id`, { id }),
      data: payload,
      signal: options?.signal,
    }),

  delete: (id: number, options?: ApiCallOptions) =>
    request<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
} as const;
```

### 3.3 `buildEndpoint` - Path parameters

`buildEndpoint` thay thế `:param` trong URL template:

```ts
import { buildEndpoint } from "@/shared/api/endpoints";

// Basic usage
buildEndpoint("/api/v2/Course/:id", { id: 42 });
// → "/api/v2/Course/42"

// Multiple params
buildEndpoint("/api/v2/Course/:courseId/Lesson/:lessonId", {
  courseId: 10,
  lessonId: 55,
});
// → "/api/v2/Course/10/Lesson/55"

// Throws if missing parameter
buildEndpoint("/api/v2/Course/:id", {});
// → Error: Missing endpoint parameter: id
```

### 3.4 `ApiCallOptions` và `AbortSignal`

Mỗi API method chấp nhận optional `options` với `signal` để hủy request:

```ts
export interface ApiCallOptions {
  signal?: AbortSignal;
}

export interface UploadApiCallOptions extends ApiCallOptions {
  onUploadProgress?: (event: AxiosProgressEvent) => void;
}
```

Signal được truyền từ React Query để tự động hủy khi component unmount:

```ts
// Trong query options
queryFn: ({ signal }) => courseApi.getActive({ signal });

// Trong component
const { data } = useQuery(courseQueryOptions.getActive());
// Request tự động hủy khi component unmount
```

---

## 4. Type Safety

### 4.1 Response envelope

Tất cả backend responses đều có dạng envelope tại `src/shared/types/api-response.ts`:

```ts
export interface ApiResponse<T> {
  success: boolean;
  error: string;
  data: T;
}
```

Ví dụ response thực tế:

```json
{
  "success": true,
  "error": "",
  "data": {
    "id": 1,
    "name": "React Course"
  }
}
```

`unwrapResponse()` trong `request.ts` tự động bóc tách envelope, trả về `data` trực tiếp.

### 4.2 Paging types

```ts
// Request
export interface PagingRequest {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string | null;
  isDescending?: boolean | null;
  keyword?: string | null;
}

// Response
export interface PagingResponse<T> {
  pageNumber: number;
  totalRecords: number;
  records: T[] | null;
}
```

### 4.3 DTO structure

DTOs nằm trong `src/entities/dtos/`, mỗi file một interface:

```
src/entities/dtos/
├── login-request/
│   └── index.ts          # export interface LoginRequest
├── auth-response/
│   └── index.ts          # export interface AuthResponse
└── create-course-request/
    └── index.ts          # export interface CreateCourseRequest (không phải barrel)
```

### 4.4 Base entity

```ts
// src/shared/types/base-entity.ts
export interface BaseEntity {
  id: number;
  code: string | null;
  name: string | null;
  description: string | null;
  isDefault: boolean | null;
  sortOrder: number | null;
  createdAt: ISODateString;
  createdBy: string | null;
  updatedAt: ISODateString | null;
  status: GeneralStatus;
}
```

---

## 5. React Query Integration

### 5.1 Query Options pattern

Sử dụng `queryOptions()` factory tại `src/entities/queries/`:

```ts
// src/entities/queries/course-module/course.query.ts

import { queryOptions } from "@tanstack/react-query";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";

export const courseQueryOptions = {
  // GET list
  getActive: () =>
    queryOptions({
      queryKey: courseQueryKeys.activeCourses(),
      queryFn: ({ signal }) => courseApi.getActive({ signal }),
    }),

  // GET list with params
  pagination: (params: CoursePagingRequest) => {
    const request = { ...params }; // Spread để ổn định query key
    return queryOptions({
      queryKey: courseQueryKeys.courseList(request),
      queryFn: ({ signal }) => courseApi.pagination(request, { signal }),
    });
  },

  // GET detail với conditional fetching
  getById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.courseDetail(id),
      queryFn: ({ signal }) => courseApi.getById(id, { signal }),
      enabled: id > 0, // Chỉ fetch khi id hợp lệ
    }),
} as const;
```

**Sử dụng trong component:**

```tsx
import { useQuery } from "@tanstack/react-query";
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";

const CourseList = () => {
  const { data, isLoading, error } = useQuery(courseQueryOptions.getActive());
  // data: CourseResponse[] | undefined
};

const CourseDetail = ({ id }: { id: number }) => {
  const { data } = useQuery(courseQueryOptions.getById(id));
  // data: CourseResponse | undefined (chỉ fetch khi id > 0)
};
```

### 5.2 Mutation Options pattern

Sử dụng `mutationOptions()` factory với `QueryClient` injection:

```ts
// src/entities/queries/course-module/course.query.ts

import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { courseMutationKeys } from "@/shared/api/query-keys/course-mutation-keys";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { invalidateKeys } from "@/entities/queries/shared";

export const courseMutationOptions = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: courseMutationKeys.courses.create(),
      mutationFn: (payload: CreateCourseRequest) => courseApi.create(payload),
      onSuccess: async () =>
        invalidateKeys(queryClient, courseQueryKeys.courses()),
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
} as const;
```

**Sử dụng trong component:**

```tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { courseMutationOptions } from "@/entities/queries/course-module/course.query";

const CreateCourseForm = () => {
  const queryClient = useQueryClient();
  const createMutation = useMutation(courseMutationOptions.create(queryClient));

  const handleSubmit = (payload: CreateCourseRequest) => {
    createMutation.mutate(payload);
    // Tự động invalidate courseQueryKeys.courses() sau khi thành công
  };
};
```

### 5.3 Query Keys hierarchy

Query keys tổ chức theo module, tại `src/shared/api/query-keys/`:

```ts
// Auth keys
authQueryKeys = {
  all: ["auth"],
  profiles: () => ["auth", "profiles"],
  profile: (userId) => ["auth", "profiles", userId],
  users: () => ["auth", "users"],
  userList: (params) => ["auth", "users", "list", params],
};

// Course keys
courseQueryKeys = {
  all: ["courses"],
  courses: () => ["courses", "list"],
  courseList: (params) => ["courses", "list", params],
  courseDetail: (id) => ["courses", "detail", id],
  activeCourses: () => ["courses", "active"],
  enrollments: () => ["courses", "enrollments"],
};

// Mutation keys
courseMutationKeys = {
  courses: {
    create: () => ["courses", "mutations", "create"],
    update: () => ["courses", "mutations", "update"],
    delete: () => ["courses", "mutations", "delete"],
  },
};
```

### 5.4 Cache invalidation

```ts
// src/entities/queries/shared.ts
import type { QueryClient, QueryKey } from "@tanstack/react-query";

export const invalidateKeys = (
  queryClient: QueryClient,
  ...queryKeys: QueryKey[]
) =>
  Promise.all(
    queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );

// Sử dụng
onSuccess: async () =>
  invalidateKeys(
    queryClient,
    courseQueryKeys.courses(), // Invalidate danh sách
    courseQueryKeys.courseDetail(id), // Invalidate detail
  );
```

### 5.5 Polling pattern

```ts
import { queryOptions } from "@tanstack/react-query";

export const paymentOrderQueryOptions = {
  getStatus: (code: string) =>
    queryOptions({
      queryKey: paymentQueryKeys.orderStatus(code),
      queryFn: ({ signal }) => paymentOrderApi.getStatus(code, { signal }),
      enabled: code.length > 0,
      // Polling: tiếp tục poll nếu status là Pending
      refetchInterval: (query) => {
        const status = query.state.data?.data.orderStatus;
        return status === undefined || status === OrderStatus.Pending
          ? 3000 // 3 giây
          : false; // Dừng polling
      },
    }),
};
```

### 5.6 Upload mutation với progress

```ts
// UploadCourseVideoInput
export interface UploadCourseVideoInput {
  lessonId: number;
  file: File;
  encoderPreset?: string;
}

// Mutation option
uploadVideo: (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: courseMutationKeys.courses.uploadVideo(),
    mutationFn: ({
      signal,
      onUploadProgress,
      ...input
    }: UploadMutationVariables<UploadCourseVideoInput>) =>
      courseApi.uploadVideo(input, { signal, onUploadProgress }),
    onSuccess: async (_, input) =>
      invalidateKeys(
        queryClient,
        courseQueryKeys.courses(),
        courseQueryKeys.lessonDetail(input.lessonId),
      ),
  }),
```

```tsx
// Component sử dụng
const uploadMutation = useMutation(
  courseMutationOptions.uploadVideo(queryClient),
);

// Gọi với progress tracking
uploadMutation.mutate({
  lessonId: 1,
  file: selectedFile,
  onUploadProgress: (event) => {
    const percent = Math.round((event.loaded * 100) / event.total!);
    setProgress(percent);
  },
});
```

---

## 6. Error Handling

### 6.1 ApiError class

`ApiError` tại `src/shared/api/api-error.ts`:

```ts
export type ApiErrorKind =
  | "validation" // 400, 422
  | "unauthorized" // 401
  | "forbidden" // 403
  | "not-found" // 404
  | "conflict" // 409
  | "rate-limit" // 429
  | "timeout" // ECONNABORTED
  | "network" // No response
  | "cancelled" // Request cancelled
  | "server" // 5xx
  | "unknown"; // Fallback

export class ApiError extends Error {
  readonly code?: string; // Backend error code
  readonly details?: unknown; // Raw error details
  readonly fieldErrors?: Record<string, string[]>; // Validation errors by field
  readonly kind: ApiErrorKind; // Semantic error type
  readonly requestId?: string; // x-request-id header
  readonly status?: number; // HTTP status code
}
```

### 6.2 `getApiError()` - Transform mọi error

```ts
import { getApiError } from "@/shared/api/api-error";

try {
  await courseApi.create(payload);
} catch (error) {
  const apiError = getApiError(error);

  console.log(apiError.kind); // "validation"
  console.log(apiError.status); // 400
  console.log(apiError.message); // "Name is required"
  console.log(apiError.fieldErrors); // { name: ["Name is required"] }
  console.log(apiError.requestId); // "abc-123-xyz"
}
```

### 6.3 Field errors cho form validation

```ts
try {
  await createMutation.mutateAsync(payload);
} catch (error) {
  const apiError = getApiError(error);

  // Hiển thị lỗi chung
  setError("root", { message: apiError.message });

  // Hiển thị lỗi theo field
  if (apiError.fieldErrors) {
    Object.entries(apiError.fieldErrors).forEach(([field, messages]) => {
      setError(field as keyof LoginFormValues, {
        message: messages.join(", "),
      });
    });
  }
}
```

### 6.4 i18n error messages

Tin nhắn lỗi mặc định được internationalize:

```ts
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
```

### 6.5 Kiểm tra kind trong component

```ts
import { getApiError, type ApiErrorKind } from "@/shared/api/api-error";

const handleSubmit = async () => {
  try {
    await loginMutation.mutateAsync(payload);
  } catch (error) {
    const apiError = getApiError(error);

    switch (apiError.kind) {
      case "validation":
        // Hiển thị lỗi field-level
        break;
      case "unauthorized":
        // Redirect to login
        break;
      case "network":
        // Hiển thị thông báo mất kết nối
        break;
      default:
      // Hiển thị lỗi chung
    }
  }
};
```

---

## 7. Authentication

### 7.1 Token storage

Tokens được lưu trong Zustand store với localStorage persistence:

```ts
// src/shared/stores/auth.ts
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      claims: null,
      roles: [],
      sessionStatus: 'hydrating',

      setTokens: ({ accessToken, refreshToken }) => {
        const session = authenticatedState(accessToken)
        set(session ? { ...session, refreshToken } : { ... })
      },

      clearTokens: () => set({
        accessToken: null,
        refreshToken: null,
        claims: null,
        roles: [],
        sessionStatus: 'anonymous'
      }),
    }),
    {
      name: 'edumy-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: ({ accessToken, refreshToken }) => ({ accessToken, refreshToken }),
    },
  ),
)

// Standalone functions cho interceptors (non-React context)
export const getAccessToken = () => useAuthStore.getState().accessToken
export const getRefreshToken = () => useAuthStore.getState().refreshToken
export const setAuthTokens = (tokens) => useAuthStore.getState().setTokens(tokens)
export const clearAuthTokens = () => useAuthStore.getState().clearTokens()
```

### 7.2 Token attachment (interceptor)

```ts
// src/shared/api/interceptors.ts
client.interceptors.request.use((config) => {
  // Gắn Accept-Language header
  attachLanguageHeader(config);

  // Gắn Authorization header
  const accessToken = getAccessToken();
  if (accessToken) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return config;
});
```

### 7.3 Token refresh logic

```ts
// Deduplication: chỉ 1 refresh request tại một thời điểm
let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = () => {
  // Nếu đang refresh, return promise hiện tại
  if (refreshPromise) return refreshPromise;

  const refreshToken = getRefreshToken();
  if (!refreshToken) return Promise.reject(new Error("Missing refresh token"));

  refreshPromise = refreshClient
    .post("/api/v2/Auth/RefrestToken", { refreshToken })
    .then(({ data: response }) => {
      // Kiểm tra refresh token hasn't been rotated by another tab
      if (getRefreshToken() !== refreshToken) {
        throw new Error("Token already refreshed");
      }

      setAuthTokens({
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
      });

      return response.data.accessToken;
    })
    .finally(() => {
      refreshPromise = null; // Reset sau khi hoàn thành
    });

  return refreshPromise;
};
```

### 7.4 401 handling flow

```
Request trả về 401
  → Kiểm tra skipTokenRefresh && skipAuthFailureHandling
    → Nếu có: clear auth state, dispatch event, throw error
    → Nếu không:
      → Kiểm tra có access token + refresh token không
        → Nếu không: clear auth state, throw error
        → Nếu có:
          → Kiểm tra token đã được refresh bởi request khác chưa
            → Nếu rồi: dùng token mới
            → Nếu chưa: gọi refresh API
          → Retry request với token mới
          → Nếu retry thất bại: clear auth state, throw error
```

### 7.5 Auth-aware vs Auth-unaware endpoints

**Auth-aware** (default): Gắn token tự động, refresh khi 401

```ts
getById: (id: number, options?: ApiCallOptions) =>
  courseRequest<CourseResponse>({
    method: "GET",
    url: buildEndpoint(`${path}/:id`, { id }),
    signal: options?.signal,
    // Không cần set gì thêm - interceptor tự xử lý
  }),
```

**Auth-unaware**: Không gắn token, không refresh on 401

```ts
login: (payload: LoginRequest, options?: ApiCallOptions) =>
  authRequest<AuthResponse>({
    method: "POST",
    url: `${authPath}/Login`,
    data: payload,
    signal: options?.signal,
    skipTokenRefresh: true,          // Không refresh on 401
    skipAuthFailureHandling: true,   // Không clear auth state
  }),
```

Các endpoints cần `skipTokenRefresh` + `skipAuthFailureHandling`:

- `login`, `register`, `forgotPassword`, `resetPassword`
- `activate`, `logout`, `refreshToken`

### 7.6 Auth session initialization

Khi app load, `AuthSessionProvider` kiểm tra token:

```ts
// src/app/providers/auth-session.ts
export const initializeAuthSession = async (refresh) => {
  const state = useAuthStore.getState();
  const claims = state.accessToken
    ? decodeAccessToken(state.accessToken)
    : null;

  // 1. Token còn fresh → rehydrate từ localStorage
  if (state.accessToken && claims && isAccessTokenFresh(claims)) {
    state.setTokens({
      accessToken: state.accessToken,
      refreshToken: state.refreshToken,
    });
    return;
  }

  // 2. Hết hạn nhưng có refresh token → gọi refresh API
  if (!state.refreshToken) {
    state.clearTokens();
    return;
  }

  state.setSessionStatus("refreshing");
  try {
    const response = await refresh(state.refreshToken);
    useAuthStore.getState().setTokens({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    });
  } catch {
    useAuthStore.getState().clearTokens();
  }
};
```

### 7.7 Clear cache on logout

```ts
// src/app/providers/query-provider.tsx
useEffect(() => {
  const clearAuthenticatedCache = () => queryClient.clear();
  window.addEventListener(AUTH_UNAUTHORIZED_EVENT, clearAuthenticatedCache);
  return () =>
    window.removeEventListener(
      AUTH_UNAUTHORIZED_EVENT,
      clearAuthenticatedCache,
    );
}, [queryClient]);
```

---

## 8. Các patterns phổ biến

### 8.1 GET - Danh sách

```ts
getActive: (options?: ApiCallOptions) =>
  courseRequest<CourseResponse[]>({
    method: "GET",
    url: path,
    signal: options?.signal,
  }),
```

### 8.2 GET - Chi tiết với path param

```ts
getById: (id: number, options?: ApiCallOptions) =>
  courseRequest<CourseResponse>({
    method: "GET",
    url: buildEndpoint(`${path}/:id`, { id }),
    signal: options?.signal,
  }),
```

### 8.3 GET - Query params

```ts
getProfile: (userId: string, options?: ApiCallOptions) =>
  authRequest<UserResponse>({
    method: "GET",
    url: `${authPath}/GetProfile`,
    params: { userId },
    signal: options?.signal,
  }),
```

### 8.4 GET - Blob download

```ts
downloadTemplate: (options?: ApiCallOptions) =>
  courseRequest<Blob>({
    method: "GET",
    url: `${path}/DownloadTemplate`,
    responseType: 'blob',
    signal: options?.signal,
  }),
```

### 8.5 POST - JSON body

```ts
create: (payload: CreateCourseRequest, options?: ApiCallOptions) =>
  courseRequest<CourseResponse>({
    method: "POST",
    url: path,
    data: payload,
    signal: options?.signal,
  }),
```

### 8.6 POST - Pagination (body thay vì query)

```ts
pagination: (payload: CoursePagingRequest, options?: ApiCallOptions) =>
  courseRequest<PagingResponse<CourseResponse>>({
    method: "POST",
    url: `${path}/Pagination`,
    data: payload,
    signal: options?.signal,
  }),
```

### 8.7 POST - File upload với FormData

```ts
const fileForm = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return formData;
};

uploadVideo: (input: UploadCourseVideoInput, options?: UploadApiCallOptions) =>
  courseRequest<CourseVideoUploadResponse>({
    method: "POST",
    url: buildEndpoint(`${path}/UploadVideo/:lessonId`, {
      lessonId: input.lessonId,
    }),
    data: fileForm(input.file),
    params: { encoderPreset: input.encoderPreset },
    signal: options?.signal,
    onUploadProgress: options?.onUploadProgress,
  }),
```

### 8.8 PUT - Update

```ts
update: (payload: UpdateCourseRequest, options?: ApiCallOptions) =>
  courseRequest<CourseResponse>({
    method: "PUT",
    url: `${path}/Update`,
    data: payload,
    signal: options?.signal,
  }),
```

### 8.9 DELETE

```ts
delete: (id: number, options?: ApiCallOptions) =>
  courseRequest<void>({
    method: "DELETE",
    url: buildEndpoint(`${path}/:id`, { id }),
    signal: options?.signal,
  }),
```

### 8.10 PUT - Upload avatar

```ts
uploadAvatar: (file: File, options?: UploadApiCallOptions) => {
  const data = new FormData()
  data.append('file', file)
  return request<UploadQueuedResponse>({
    method: 'PUT',
    url: `${path}/avatar`,
    data,
    signal: options?.signal,
    onUploadProgress: options?.onUploadProgress,
  })
},
```

---

## 9. Best Practices

### 9.1 Do's

| Rule                                                  | Lý do                               |
| ----------------------------------------------------- | ----------------------------------- |
| Luôn truyền `signal` từ queryFn/mutationFn            | Tự động hủy request khi unmount     |
| Sử dụng `queryOptions()` thay vì `useQuery` trực tiếp | Tái sử dụng query config, type-safe |
| Spread params khi tạo query key                       | Tránh mutation reference            |
| Sử dụng `buildEndpoint` cho path params               | Type-safe, auto-encode, fail-fast   |
| Set `enabled` cho conditional queries                 | Tránh fetch không cần thiết         |
| Sử dụng `invalidateKeys` sau mutation                 | Tự động refetch data stale          |
| Set `skipTokenRefresh` cho auth endpoints             | Tránh circular dependency           |
| Decode JWT claims ở store hydration                   | Không cần gọi API để lấy user info  |

### 9.2 Don'ts

| Rule                                              | Lý do                                       |
| ------------------------------------------------- | ------------------------------------------- |
| Không gọi API trực tiếp từ component              | Vi phạm separation of concerns              |
| Không hardcode URLs                               | Sử dụng `buildEndpoint` hoặc path constants |
| Không ignore error handling                       | Luôn catch và transform bằng `getApiError`  |
| Không store tokens trong memory alone             | Phải persist trong localStorage             |
| Không tạo Axios instance mới mỗi request          | Sử dụng shared instances                    |
| Không use `react-query` cache mà không invalidate | Data sẽ stale                               |
| Không gọi `refreshAccessToken` trực tiếp          | Chỉ interceptor mới được gọi                |
| Không truyền raw error cho UI                     | Luôn transform qua `getApiError()`          |

### 9.3 Checklist khi tạo API service mới

```
□ Tạo DTO types (request/response) trong src/entities/dtos/
□ Tạo ViewModel types trong src/entities/viewmodels/
□ Tạo API service trong src/entities/apis/<module>/
□ Tạo Query Keys trong src/shared/api/query-keys/
□ Tạo Query Options trong src/entities/queries/<module>/
□ Tạo Mutation Options (nếu có CRUD)
□ Export trực tiếp tại file khai báo, không tạo barrel mới
□ Kiểm tra TypeScript: npx tsc --noEmit
□ Kiểm tra ESLint: npm run lint
```

### 9.4 File structure template

```
src/entities/
├── dtos/
│   └── your-entity/
│       ├── create-your-entity-request.ts
│       └── update-your-entity-request.ts
├── viewmodels/
│   └── your-entity-response.ts
├── apis/
│   └── system-module/
│       └── your-entity.api.ts
└── queries/
    └── system-module/
        └── your-entity.query.ts

src/shared/api/query-keys/
└── system-query-keys.ts  (thêm keys mới)
```

---

## Appendix: Quick Reference

### Import paths

```ts
// API clients
import {
  courseApiClient,
  authApiClient,
  systemApiClient,
  paymentApiClient,
} from "@/shared/api/axios";

// Utilities
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";

// Types
import type {
  ApiCallOptions,
  UploadApiCallOptions,
} from "@/shared/api/options";
import type { ApiResponse } from "@/shared/types/api-response";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

// Error handling
import { getApiError, type ApiError } from "@/shared/api/api-error";

// React Query
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { courseMutationOptions } from "@/entities/queries/course-module/course.query";

// Query keys
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import { courseMutationKeys } from "@/shared/api/query-keys/course-mutation-keys";
```

### Command reference

```bash
# Type check
npx tsc --noEmit

# Lint
npm run lint

# Lint fix
npm run lint:fix
```
