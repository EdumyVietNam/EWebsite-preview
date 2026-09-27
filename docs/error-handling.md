# Xử lý lỗi

## Mục tiêu

Mọi HTTP failure đi qua `getApiError()` để UI không phụ thuộc shape Axios hoặc
shape lỗi riêng của từng backend module.

```ts
import { getApiError } from "@/shared/api/api-error";

try {
  await mutation.mutateAsync(payload);
} catch (cause) {
  const error = getApiError(cause);
  showError(error.message);
}
```

`getApiError()` idempotent: nếu input đã là `ApiError`, nó trả lại chính object
đó.

## ApiError fields

| Field         | Ý nghĩa                                    |
| ------------- | ------------------------------------------ |
| `kind`        | Nhóm lỗi ổn định để UI quyết định hành vi  |
| `message`     | Backend message hoặc fallback tiếng Việt   |
| `status`      | HTTP status nếu có response                |
| `code`        | Backend/transport code nếu có              |
| `details`     | Chi tiết raw đã normalize                  |
| `fieldErrors` | `Record<string, string[]>` cho validation  |
| `requestId`   | `x-request-id` hoặc `x-correlation-id`     |
| `cause`       | Lỗi gốc để debug, không hiển thị trực tiếp |

## Kind mapping

| Kind           | Nguồn thường gặp       | UI khuyến nghị                         |
| -------------- | ---------------------- | -------------------------------------- |
| `validation`   | 400, 422               | Map field/root errors                  |
| `unauthorized` | 401                    | Để interceptor khôi phục/clear session |
| `forbidden`    | 403                    | Thông báo không đủ quyền               |
| `not-found`    | 404                    | Empty/not-found page tùy context       |
| `conflict`     | 409                    | Báo dữ liệu đã thay đổi/trùng          |
| `rate-limit`   | 429                    | Báo thử lại sau, hạn chế spam          |
| `timeout`      | ECONNABORTED/ETIMEDOUT | Cho retry có chủ đích                  |
| `network`      | Không có response      | Kiểm tra kết nối/backend/CORS/TLS      |
| `cancelled`    | Abort                  | Thường không thông báo                 |
| `server`       | 5xx                    | Generic error + request ID             |
| `unknown`      | Shape/status khác      | Generic fallback và logging            |

## Message resolution

Thứ tự ưu tiên:

1. Response string không rỗng.
2. `error`, `message`, `detail`, `title` ở response ngoài.
3. Các field trên trong envelope `data`.
4. Fallback theo `kind`.

Validation errors theo ASP.NET shape `data.errors` được map vào `fieldErrors`.
Backend field name có thể khác casing/form name; tạo mapping explicit nếu cần.

## Query error UI

```tsx
const query = useQuery(courseQueryOptions.getById(id));

if (query.isPending) return <Loading />;
if (query.isError) {
  const error = getApiError(query.error);
  if (error.kind === "not-found") return <NotFound />;
  return (
    <ApiErrorState
      error={query.error}
      isRetrying={query.isFetching}
      onRetry={() => query.refetch()}
    />
  );
}
```

Import `ApiErrorState` từ
`@/shared/components/api-error-state/api-error-state`. Component tự chuẩn hóa
`ApiError`, hiển thị `requestId` và cung cấp nhãn retry theo ngôn ngữ hiện tại.
Truyền `title` hoặc `description` nếu cần thông báo riêng của màn hình, và
`compact` cho drawer/dialog. Với nhiều query phụ thuộc cùng một màn hình, thử
lại các query lỗi; không dùng component này để thay validation hoặc toast lỗi
submit form.

Không render stale success UI như mới nếu query failure làm dữ liệu không còn
đáng tin. React Query phân biệt `isPending`, `isError`, `isFetching`; dùng đúng
state cho initial load và background refetch.

## Mutation error UI

- Field validation -> inline dưới control.
- Form mutation có root/business error -> bật toast bằng
  `meta.showErrorToast: true`.
- Global destructive action -> toast/notification có context.
- 403 -> không tự retry.
- Network/timeout -> cho người dùng retry nếu operation idempotent hoặc backend
  có idempotency protection.

Toast form được xử lý toàn cục tại `MutationCache`; không gọi lại
`toast.error()` trong `catch` cho cùng lỗi. Xem [Toast notification](./toast.md)
để biết convention opt-in, hành vi timer và cách gọi thủ công.

Không retry mù mutation tạo payment/order vì có thể tạo duplicate.

## 401 là trường hợp đặc biệt

Business request 401 được interceptor refresh và retry một lần. Feature thường
chỉ thấy lỗi nếu phục hồi thất bại; lúc đó store/cache đã được clear.

Auth lifecycle request đặt:

```ts
skipTokenRefresh: true,
skipAuthFailureHandling: true,
```

Nhờ vậy login sai password không làm refresh hoặc xóa một phiên khác đang có.

## Logging và observability

Khi thêm logging service:

- ghi `kind`, status, code, requestId, endpoint logical name;
- không ghi Authorization header, access/refresh/reset token, password;
- scrub request body có PII;
- cancellation không nên báo error;
- tránh gửi cùng lỗi nhiều lần từ Axios, query và component.

`requestId` nên hiển thị trong support details để backend tra log.

## Error boundary

Error boundary phù hợp với render/runtime exception, không thay thế API state.
`src/shared/ui/error-fallback` hiện là placeholder. Khi triển khai:

- tạo app-level fallback cho lỗi render;
- route-level boundary nếu một page có thể phục hồi độc lập;
- không expose stack trace ở production;
- cung cấp reload/back action.

## Checklist

- Error được normalize bằng `getApiError`.
- UI phân nhánh theo `kind`, không parse message để đoán status.
- Cancellation không tạo noise.
- Validation map đúng fields và có root fallback.
- 401 để interceptor xử lý, auth lifecycle có flags đúng.
- Request ID được giữ cho support.
- Log không chứa secret/PII.
