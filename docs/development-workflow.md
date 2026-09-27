# Convention và quy trình phát triển

## Nguyên tắc chung

- TypeScript strict, không dùng `any` để né contract.
- Import nội bộ ứng dụng bằng alias `@/`.
- Tên request kết thúc bằng `Request`, response/view model kết thúc bằng
  `Response`.
- Database entity nằm trong file `src/entities/models/<name>.type.ts`.
- Mỗi controller có đúng một file API và một file query tương ứng.
- Component không tự tạo query key và không gọi Axios client trực tiếp.
- Import trực tiếp từ file khai báo; chỉ dùng barrel generate của `src/shared/icons`.

Lưu ý: convention hiện tại dùng factory camelCase như `courseQueryKeys`, không
dùng constant `QUERY_KEYS.COURSES` viết tay.

## Chỉ dẫn cho coding agent

`.codex/AGENTS.md` là nguồn convention chung của dự án. `AGENTS.md` ở gốc
repository hướng Codex và OpenCode đọc file này; `opencode.json` còn khai báo
file đó trong `instructions` để OpenCode nạp trực tiếp. Khi đổi quy ước, cập nhật
`.codex/AGENTS.md` và tài liệu liên quan trong `docs/` cùng thay đổi, tránh tạo
một bản convention riêng cho từng công cụ.

## Chọn đúng layer

| Nhu cầu                             | Vị trí                                                            |
| ----------------------------------- | ----------------------------------------------------------------- |
| Route/màn hình mới                  | `src/features/<scope>/<group>/<screen>/pages` và `src/app/router` |
| Khối UI gồm nhiều feature           | `src/widgets/<widget>`                                            |
| Use case như login/create course    | `src/features/<domain>/<action>`                                  |
| Backend DTO/VM/model                | `src/entities`                                                    |
| API/query options                   | `src/entities/apis`, `src/entities/queries`                       |
| HTTP, auth primitives, generic type | `src/shared`                                                      |
| Provider/bootstrap                  | `src/app/providers`                                               |

## Quy trình thêm endpoint mới

Giả sử backend thêm `GET /api/v2/Course/:id/summary`.

### 1. Audit backend

Xác nhận controller route, HTTP verb, policy, path/query/body parameters,
response thật sau `ReturnResponseAttribute`, nullability và enum serialization.

### 2. Khai báo response contract

```ts
// src/entities/viewmodels/course-summary-response/index.ts
export interface CourseSummaryResponse {
  courseId: number;
  lessonCount: number;
}
```

Consumer import type trực tiếp từ `@/entities/viewmodels/course-summary-response`.

### 3. Thêm API method

```ts
summary: (id: number, options?: ApiCallOptions) =>
  courseRequest<CourseSummaryResponse>({
    method: 'GET',
    url: buildEndpoint(`${path}/:id/summary`, { id }),
    signal: options?.signal,
  }),
```

### 4. Thêm query key

```ts
courseSummary: (courseId: number) =>
  [...courseRootKey, 'courses', 'summary', courseId] as const,
```

### 5. Thêm options factory

```ts
summary: (id: number) =>
  queryOptions({
    queryKey: courseQueryKeys.courseSummary(id),
    queryFn: ({ signal }) => courseApi.summary(id, { signal }),
    enabled: id > 0,
  }),
```

Tên method trong API và options factory phải giống nhau để dễ audit thiếu/thừa.

### 6. Dùng trong UI

```tsx
const summaryQuery = useQuery(courseQueryOptions.summary(courseId));
```

### 7. Kiểm tra và tài liệu

- Kiểm tra hành vi nếu có enabled/polling/invalidation đặc biệt.
- Cập nhật `docs/api-reference.md`.
- Chạy lint và build.

## Quy trình thêm mutation

Mutation cần xác định cache dependency trước khi code.

```ts
archive: (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: courseMutationKeys.courses.archive(),
    mutationFn: (id: number) => courseApi.archive(id),
    onSuccess: async (_, id) =>
      invalidateKeys(
        queryClient,
        courseQueryKeys.courses(),
        courseQueryKeys.courseDetail(id),
      ),
  }),
```

Không invalidate `courseQueryKeys.all` nếu chỉ hai nhánh bị ảnh hưởng. Nếu thay
đổi ở System module cũng làm Course module stale, invalidate cross-module keys
như các options System Course/Exam hiện có.

## Quy trình thêm màn hình và protected route

1. Tạo màn hình dưới nhóm chức năng tương ứng trong `src/features/`, với `_components/`, `hooks/` và `pages/`; đặt route page trong `pages/`.
2. Lazy import page trong `src/app/router/config/route-components.ts`.
3. Thêm `RouteTitleKey` và bản dịch `routes.*` vào cả hai locale.
4. Thêm entry vào `appRoutes`; chọn `AppLayout`, `requireAuth` hoặc `policy`.
5. Thêm route ID vào navigation của layout nếu cần xuất hiện trong menu.
6. Dùng cùng policy qua `useAuthorization()` cho action bên trong page.
7. Chạy lint và production build.

Không khai báo route nghiệp vụ trực tiếp trong `createBrowserRouter`. Xem hướng
dẫn và ví dụ đầy đủ tại [Layout và route config](./layouts-and-route-config.md).

## Quy trình thêm feature

Feature được nhóm theo chức năng có ý nghĩa với người dùng, không chỉ là
component hiển thị. Mỗi màn hình mới dùng cấu trúc chuẩn:

```text
src/features/<scope>/<group>/<screen>/
├── _components/    # component chỉ dùng trong màn hình hiện tại
├── hooks/          # custom hook và orchestration của màn hình
└── pages/          # page component được router sử dụng
```

Feature ngắn như authentication có thể dùng `src/features/auth/login/`. Schema
của màn hình được khai báo trực tiếp trong page; utility dùng lại đặt tại
`shared/utils`. Router lazy import trực tiếp file trong `pages/`.
Không đặt component/hook riêng màn hình trong `pages/` hoặc ở cấp nhóm chức năng;
chỉ đưa lên cấp nhóm khi được nhiều màn hình trong nhóm dùng chung.

Không tạo `index.ts` chỉ để re-export cho màn hình hoặc thư mục con.

Khi một màn hình compose feature khác, import trực tiếp file cần dùng.
Đưa logic dùng chung xuống `entities`/`shared` nếu thật sự
domain-agnostic.

## Quy trình thêm shared UI component

Shared UI mới phải kế thừa token hiện có, có tài liệu API ngắn trong
`docs/shared-components.md` và có preview chạy thật tại `/typography`. Preview
phải được thêm trong cùng pull request; xem checklist đầy đủ tại
[Trang preview Design System](./component-preview.md).

## Naming

| Thành phần               | Quy tắc                                   | Ví dụ                                    |
| ------------------------ | ----------------------------------------- | ---------------------------------------- |
| Component/type/interface | PascalCase                                | `CourseEditor`, `CourseResponse`         |
| Function/variable/hook   | camelCase                                 | `formatPrice`, `useAuthorization`        |
| Boolean                  | `is/has/can/should`                       | `isPending`, `hasRole`                   |
| Request/response folder  | kebab-case                                | `create-course-request`                  |
| Model file               | camelCase + `.type.ts`                    | `courseComment.type.ts`                  |
| API/query file           | kebab-case suffix                         | `course-comment.api.ts`                  |
| Constant object          | PascalCase hoặc UPPER_CASE theo ngữ nghĩa | `OrderStatus`, `AUTH_UNAUTHORIZED_EVENT` |

## Import type

Do `verbatimModuleSyntax` bật, dùng `import type` cho symbol chỉ tồn tại ở compile
time:

```ts
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
```

## Pull request checklist

- Code nằm đúng layer và không có reverse dependency.
- Contract đúng backend, gồm nullability/date/enum.
- API method dùng đúng client, route và `AbortSignal`.
- Query/mutation options và key đã thêm.
- Invalidation chính xác, không quá rộng.
- Auth lifecycle có `skipTokenRefresh` khi cần.
- UI xử lý pending/empty/error/success và accessibility cơ bản.
- Logic quan trọng đã được kiểm tra lại.
- Docs và API reference được cập nhật.
- `npm run lint` và `npm run build` pass.
