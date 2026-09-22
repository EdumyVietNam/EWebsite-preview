# Kiến trúc frontend

## Mục tiêu

Dự án tổ chức theo feature để tách phần khởi tạo ứng dụng, màn hình, khối giao
diện, domain contract và hạ tầng dùng chung. Mọi màn hình route-level nằm trong
feature tương ứng; dự án không dùng layer `src/pages`. Backend gồm bốn module
nhưng frontend dùng một contract layer thống nhất dưới `src/entities`.

## Dependency direction

```text
app -> features -> widgets -> entities -> shared
```

Một layer chỉ được import layer nằm bên phải nó:

| Layer      | Trách nhiệm                                 | Có thể import                       |
| ---------- | ------------------------------------------- | ----------------------------------- |
| `app`      | Bootstrap, providers, router, global styles | Mọi layer dưới                      |
| `features` | Màn hình và use case người dùng             | widgets, entities, shared           |
| `widgets`  | Khối UI lớn dùng lại                        | entities, shared                    |
| `entities` | Contract backend, API và query options      | shared                              |
| `shared`   | Hạ tầng/domain-agnostic primitives          | Chỉ nội bộ shared và thư viện ngoài |

Ví dụ sai: `shared/api` import component từ `features/auth`; điều này tạo vòng
phụ thuộc. Interceptor hiện chỉ phát DOM event `auth:unauthorized`, còn
`QueryProvider` ở layer `app` lắng nghe và xóa cache.

## Cấu trúc hiện tại

```text
src/
├── app/
│   ├── layouts/
│   ├── providers/
│   ├── router/
│   └── styles/
├── widgets/
├── features/
│   ├── auth/
│   └── common/
├── entities/
│   ├── apis/
│   ├── queries/
│   ├── models/
│   ├── dtos/
│   └── viewmodels/
└── shared/
    ├── api/
    ├── auth/
    ├── config/
    ├── constants/
    ├── hooks/
    ├── stores/
    ├── types/
    ├── ui/
    └── utils/
```

## Luồng dữ liệu chuẩn

### Đọc dữ liệu

```text
Page/Feature
  -> useQuery(courseQueryOptions.getById(id))
    -> courseApi.getById(id, { signal })
      -> request<CourseResponse>(courseApiClient, config)
        -> Axios request interceptor gắn token nếu có
        -> backend
        -> response interceptor xử lý 401/refresh/retry
        -> request() unwrap ApiResponse<T>
    -> React Query cache theo courseQueryKeys.courseDetail(id)
  -> render UI
```

### Ghi dữ liệu

```text
Form
  -> useMutation(courseMutationOptions.update(queryClient))
    -> courseApi.update(payload)
      -> backend
    -> onSuccess invalidate list + detail keys
  -> React Query refetch dữ liệu đang active
```

### Xác thực

```text
localStorage edumy-auth
  -> Zustand persist rehydrate
  -> AuthSessionProvider
    -> token còn hạn: authenticated
    -> token hết hạn + refresh token: refresh một lần
    -> không thể phục hồi: clear tokens, anonymous
  -> Router guards quyết định allow/login/not-found
```

## Layout và route configuration

`appRoutes` là nguồn chuẩn của path, page, title, favicon, navigation icon,
breadcrumb, layout và policy. `buildConfiguredRoutes()` nhóm config vào bốn
layout: User, Admin, Instructor và Standalone. Nếu route không khai báo layout,
User layout được dùng mặc định.

Admin layout tự áp dụng policy `AdminOrMaintainer`; Instructor layout tự áp dụng
`InstructorOnly`. Route riêng có thể khai báo policy chặt hơn. Menu và breadcrumb
đọc lại chính metadata này để tránh duplicate path/title. Breadcrumb mặc định
ẩn và chỉ hiển thị khi route khai báo `showInBreadcrumb: true`.

Chi tiết: [Layout và route config](./layouts-and-route-config.md).

## Server state và client state

- Dữ liệu lấy từ backend thuộc React Query, không copy vào Zustand.
- Token, claims và trạng thái phiên thuộc auth Zustand store.
- Input tạm thời của form thuộc React Hook Form hoặc local state.
- Trạng thái UI dùng xuyên nhiều nhánh có thể dùng Zustand riêng, nhưng không
  thêm vào auth store.

Chi tiết: [State management](./state-management.md).

## Import trực tiếp từ module

Consumer import từ file khai báo thay vì barrel trung gian:

```ts
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import type { UpdateCourseRequest } from "@/entities/dtos/update-course-request";
import {
  courseMutationOptions,
  courseQueryOptions,
} from "@/entities/queries/course-module/course.query";
import { ApiError } from "@/shared/api/api-error";
```

Không tạo `index.ts` chỉ để gom export; ngoại lệ là
`src/shared/icons/index.ts` được sinh tự động. Các `index.ts` chứa khai báo,
logic hoặc entrypoint thật vẫn được giữ. Import trực tiếp giúp tránh
self-reference và giảm rủi ro circular dependency.

## Ranh giới backend module

| Module            | Axios client       | Prefix runtime               |
| ----------------- | ------------------ | ---------------------------- |
| Authentication    | `authApiClient`    | `/authen-module` từ base URL |
| Course Management | `courseApiClient`  | `/course-module`             |
| Payment           | `paymentApiClient` | `/payment-module`            |
| System Management | `systemApiClient`  | `/system-module`             |

Tên module là ranh giới transport, không phải lý do để duplicate shared database
models. System Management là nguồn chuẩn của entity database; DTO/VM vẫn theo
controller sở hữu response.

## Quyết định kiến trúc quan trọng

- API object chỉ thực hiện HTTP; không mutate store và không hiển thị toast.
- Query options sở hữu key, cancellation, polling và invalidation.
- Feature/page sở hữu workflow UI như lưu token sau login, navigate và thông
  báo.
- `ISODateString` đại diện dữ liệu JSON; chỉ chuyển sang `Date` tại biên UI khi
  cần format/calculation.
- Role claim là chuỗi; không so với enum số `SystemRole` của database.
- Frontend authorization chỉ kiểm soát UX. Backend luôn phải enforce quyền.

## Khi thêm một phần mới

1. Xác định layer thấp nhất phù hợp.
2. Khai báo hoặc cập nhật contract ở `entities`/`shared`.
3. Thêm API method đúng module.
4. Thêm query/mutation key và options factory.
5. Xây feature, widget hoặc page sử dụng public exports.
6. Thêm page lazy import và route config; chọn layout/policy nếu cần.
7. Kiểm tra lại hành vi theo đúng rủi ro.
8. Cập nhật docs/API reference.

Không tạo một “service” thứ hai gọi Axios trực tiếp từ component vì sẽ bỏ qua
query key, cancellation, chuẩn hóa lỗi và invalidation đã thống nhất.
