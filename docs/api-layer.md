# Axios và API layer

## Tổng quan

API stack gồm:

```text
appConfig
  -> 4 Axios instances
    -> request interceptor
    -> response interceptor + token refresh
      -> createApiRequester/request<T>()
        -> controller API objects
          -> React Query options
```

Các file trọng tâm:

| File                             | Trách nhiệm                                 |
| -------------------------------- | ------------------------------------------- |
| `src/shared/config/index.ts`     | Base URLs và timeout                        |
| `src/shared/api/axios.ts`        | Tạo bốn Axios clients                       |
| `src/shared/api/interceptors.ts` | Bearer token, 401, refresh, retry           |
| `src/shared/api/request.ts`      | Gọi request, unwrap response, chuẩn hóa lỗi |
| `src/shared/api/api-error.ts`    | `ApiError` và error classification          |
| `src/shared/api/endpoints.ts`    | Encode dynamic path parameters              |
| `src/shared/api/options.ts`      | Cancellation/upload options                 |
| `src/entities/apis/**`           | API objects theo controller                 |

## Chọn đúng client

```ts
import {
  authApiClient,
  courseApiClient,
  paymentApiClient,
  systemApiClient,
} from "@/shared/api/axios";
```

API file phải nằm đúng module và dùng client tương ứng. Không hardcode hostname
trong API file.

## Khai báo controller API

Template cho controller chuẩn:

```ts
import type { CreateTagRequest } from "@/entities/dtos/create-tag-request";
import type { TagResponse } from "@/entities/viewmodels/tag-response";
import { buildEndpoint } from "@/shared/api/endpoints";
import { createApiRequester } from "@/shared/api/request";
import { systemApiClient } from "@/shared/api/axios";
import type { ApiCallOptions } from "@/shared/api/options";

const request = createApiRequester(systemApiClient);
const path = "/api/v2/CAT_Tag";

export const catTagApi = {
  getActive: (options?: ApiCallOptions) =>
    request<TagResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  getById: (id: number, options?: ApiCallOptions) =>
    request<TagResponse>({
      method: "GET",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  create: (payload: CreateTagRequest, options?: ApiCallOptions) =>
    request<TagResponse>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
} as const;
```

Rules:

- Tên file: `<controller-kebab-case>.api.ts`.
- Tên method thể hiện use case, không cần lặp controller.
- Mọi method nhận `options?: ApiCallOptions` ở cuối.
- Truyền `signal` cho Axios để React Query hủy request khi query obsolete.
- Dynamic path dùng `buildEndpoint`, tự `encodeURIComponent` và fail sớm nếu
  thiếu param.
- API method trả payload đã unwrap, không trả `AxiosResponse`.
- Export API object ngay trong file controller; consumer import trực tiếp file đó.

## Query, body và path parameters

```ts
// Path
url: buildEndpoint(`${path}/:id`, { id });

// Query string
params: {
  (userId, voucherCode);
}

// JSON body
data: payload;
```

Không nối raw user input vào URL. `buildEndpoint` encode path; Axios encode query
params. Không gửi `undefined` nếu backend phân biệt absent với empty; xây payload
rõ ràng khi cần.

## Upload file

```ts
export interface UploadAvatarInput {
  file: File;
}

const formData = new FormData();
formData.append("file", input.file);

return request<UploadQueuedResponse>({
  method: "PUT",
  url: `${path}/UploadAvatar`,
  data: formData,
  signal: options?.signal,
  onUploadProgress: options?.onUploadProgress,
});
```

Không tự set header `Content-Type: multipart/form-data`; browser/Axios phải thêm
boundary. UI có thể tính phần trăm:

```ts
const percent = event.total
  ? Math.round((event.loaded * 100) / event.total)
  : undefined;
```

Upload mutation variables gộp input, `signal` và `onUploadProgress`; xem
[React Query](./react-query.md).

## Download file

```ts
request<Blob>({
  method: "GET",
  url: `${path}/DownloadTemplate`,
  responseType: "blob",
  signal: options?.signal,
});
```

Tạo URL tạm và luôn revoke:

```ts
const blob = await mutation.mutateAsync();
const url = URL.createObjectURL(blob);
const anchor = document.createElement("a");
anchor.href = url;
anchor.download = "template.xlsx";
anchor.click();
URL.revokeObjectURL(url);
```

Download là mutation trong dự án vì đây là user-triggered side effect và không
cần cache Blob lâu dài.

## Response unwrap

`request<T>()` xử lý:

- `204`, empty string hoặc `undefined` -> `undefined as T`;
- response không theo envelope -> trả raw payload;
- `{ success: true, data }` -> trả `data`;
- `{ success: false, error, data }` -> ném `ApiError`;
- Axios/network errors -> `getApiError(error)`.

Chỉ global envelope ngoài cùng được unwrap. Không unwrap đệ quy vì một số nested
anonymous payload là contract thật của endpoint.

## Bearer token

Request interceptor đọc access token mới nhất từ Zustand tại thời điểm gửi:

```http
Authorization: Bearer <access-token>
```

Không có `skipAuth`: có token thì gắn, không có thì gửi bình thường. Public API
có dư token được chấp nhận theo quyết định của dự án.

Không set Authorization bằng default header khi login vì token có thể đổi sau
khi client được tạo.

## Xử lý 401 và refresh

Với request thường:

1. Backend trả 401.
2. Interceptor kiểm tra request chưa `hasRetried` và không `skipTokenRefresh`.
3. Nếu có access + refresh token, gọi `/api/v2/Auth/RefrestToken`.
4. Mọi 401 đồng thời dùng chung một `refreshPromise`.
5. Lưu cặp token mới.
6. Retry request cũ đúng một lần với token mới và `hasRetried = true`.
7. Nếu refresh/retry thất bại, xóa auth state và phát `auth:unauthorized`.

Nếu request đã gửi token cũ trong khi store đã có token mới, interceptor dùng
token trong store và retry ngay, tránh refresh thừa.

## `skipTokenRefresh` và `skipAuthFailureHandling`

Hai flags mở rộng `AxiosRequestConfig` trong `axios-config.d.ts`:

```ts
skipTokenRefresh: true,
skipAuthFailureHandling: true,
```

`skipTokenRefresh` bắt buộc cho auth lifecycle endpoints như login, register,
forgot/reset password, activation, refresh và logout để chặn recursion hoặc
refresh vô nghĩa.

`skipAuthFailureHandling` dùng khi 401 của request không được phép xóa phiên hiện
tại. Trong auth lifecycle, thường đặt cả hai. Không đặt flags này cho protected
business API vì sẽ vô hiệu hóa session recovery.

`hasRetried` là cờ internal; code nghiệp vụ không tự set.

## Cancellation

Trong query options:

```ts
queryFn: ({ signal }) => courseApi.getById(id, { signal });
```

Khi gọi trực tiếp:

```ts
const controller = new AbortController();
const promise = courseApi.getById(id, { signal: controller.signal });
controller.abort();
await promise;
```

Cancellation được map thành `ApiError.kind === 'cancelled'`. Thông thường không
hiển thị toast lỗi cho cancellation do navigation hoặc query replacement.

## Không làm trong API object

- Không gọi hook.
- Không đọc router/navigate.
- Không hiển thị toast/modal.
- Không lưu token hoặc server data.
- Không tự retry business failure.
- Không tạo query key.

## Checklist endpoint mới

- Đúng client/module/controller route/verb.
- Request và response type đúng wire contract.
- Dynamic path được encode.
- Có `signal` và upload progress nếu phù hợp.
- Auth lifecycle flags đúng và không bị lạm dụng.
- API object, query option và query key đã cập nhật tại file khai báo.
- API reference đã cập nhật.
