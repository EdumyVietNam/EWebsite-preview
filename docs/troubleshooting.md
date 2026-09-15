# Troubleshooting

## Cách chẩn đoán chung

1. Xác định lỗi compile, lint, test, browser render hay network.
2. Đọc error đầu tiên, không chỉ error cuối chuỗi.
3. Kiểm tra Network tab: full URL, method, status, request/response payload.
4. Kiểm tra app state/token mà không copy secret vào issue.
5. So sánh API file với backend controller và audit.
6. Tạo reproduction nhỏ, sau đó thêm regression test.

## API gọi sai URL hoặc 404

Kiểm tra:

- `.env` không chứa `/api/v2`;
- base URL có đúng module segment;
- API file dùng đúng Axios client;
- controller/action casing và spelling khớp backend;
- dynamic path parameter không thiếu;
- gateway rewrite không lặp module prefix.

Ví dụ course URL đúng:

```text
<VITE_COURSE_API_BASE_URL>/api/v2/Course/10
```

Hai route backend đã biết không nên tự gọi:

- `GoogleController.Login` có duplicated/ambiguous action route;
- `CourseController.Disable` dùng absolute route sai module prefix. Đây là course
  controller disable, không phải `ExamController.Disable` đang hợp lệ.

## CORS hoặc lỗi network nhưng backend vẫn chạy

Network error không có response có thể do:

- CORS/preflight bị chặn;
- local HTTPS certificate chưa trust;
- mixed content (frontend HTTPS gọi HTTP);
- DNS/gateway không truy cập được;
- browser extension/proxy;
- timeout 30 giây.

Xem request `OPTIONS`, browser console và backend/gateway log. Không sửa bằng
cách vô hiệu TLS hoặc dùng `mode: no-cors`.

## 401 lặp hoặc refresh loop

Xác nhận auth lifecycle requests có:

```ts
skipTokenRefresh: true,
skipAuthFailureHandling: true,
```

Xác nhận request retry có `hasRetried: true`, refresh endpoint dùng client riêng,
và backend trả đúng `accessToken`. Không xóa `skipTokenRefresh` khỏi refresh
endpoint.

Nếu nhiều request 401 nhưng có nhiều refresh calls, kiểm tra có tạo interceptor
implementation/client khác ngoài hạ tầng chung hay không.

## Login thành công nhưng app vẫn anonymous

Kiểm tra:

- response có `accessToken`;
- token là JWT decode được;
- payload có string `sub` và numeric `exp`;
- `exp` chưa hết hạn/quá sát 30 giây clock skew;
- gọi `setTokens`, không chỉ set local variable;
- system clock của máy không sai;
- role lạ không ảnh hưởng authentication nhưng có thể ảnh hưởng policy.

## Reload làm mất phiên

Kiểm tra localStorage key `edumy-auth`, Zustand hydration, browser privacy mode và
refresh token. Nếu access token hết hạn và refresh thất bại, clear session là hành
vi đúng. Xem network call `Auth/RefrestToken` (backend hiện dùng spelling này).

## User đúng role nhưng bị 404

Inspect decoded claim shape mà không chia sẻ token thật. Supported claims là
`role`, `roles` và full ASP.NET role URI; value phải đúng casing `Admin`,
`Maintainer`, `Instructor`, `User`. Không dùng numeric `SystemRole` trong JWT UI
logic.

Xác nhận route dùng policy dự kiến và policy map có role đó.

## Query không chạy

Kiểm tra `enabled`:

- numeric ID phải `> 0`;
- string code/user ID phải không rỗng;
- component vẫn gọi hook không điều kiện.

Kiểm tra factory nhận đúng parameter và consumer import đúng module options.

## Query không refetch sau mutation

Kiểm tra:

- consumer dùng options factory chuẩn;
- mutation nhận đúng `queryClient`;
- `onSuccess` thực sự chạy;
- invalidated key là prefix của cached key;
- ID trong payload khớp detail key;
- có dependency cross-module chưa invalidate.

Dùng React Query Devtools nếu sau này dependency được thêm; hiện dự án chưa cấu
hình devtools.

## Polling không dừng

Payment poll dựa numeric `OrderStatus`; job poll dựa string status
`Pending/Processing`. Kiểm tra backend serialization và nested response shape.
Nếu backend thêm terminal status, cập nhật condition và behavior test.

## Upload lỗi hoặc progress không chạy

- Không set thủ công multipart content type/boundary.
- FormData field name phải đúng backend (`file`).
- Kiểm tra file size/proxy body limit.
- `event.total` có thể undefined; UI phải chịu được.
- Progress behavior tùy adapter/browser; không dùng nó làm bằng chứng server đã
  xử lý xong.
- Upload có thể chỉ trả job ID; theo dõi bằng job polling nếu contract yêu cầu.

## Download nhận JSON/HTML thay vì file

Kiểm tra `responseType: 'blob'`, base URL và authorization. HTML thường là SPA
fallback/gateway route sai. JSON Blob có thể chứa backend error; inspect status và
content type trước khi tự động lưu.

## TypeScript báo import chỉ dùng làm type

Do `verbatimModuleSyntax`, đổi sang:

```ts
import type { CourseResponse } from '@/entities'
```

Nếu import alias không resolve, reload workspace TypeScript và kiểm tra cả
`tsconfig.app.json` lẫn `vite.config.ts`.

## Build pass local nhưng deploy deep link 404

Hosting chưa fallback route về `index.html`. Cấu hình SPA rewrite cho route
browser nhưng không rewrite asset/API paths.

## Ant Design bị thay đổi style mặc định

Kiểm tra có ai import Tailwind preflight/base reset không. Dự án chủ động chỉ
import theme và utilities. Kiểm tra thêm global `.ant-*` overrides.

## Test query coverage fail

Thông báo thường nghĩa là:

- thêm API method nhưng chưa thêm options method cùng tên;
- duplicate cùng tên giữa query và mutation options;
- thêm controller mới nhưng chưa đăng ký tuple;
- expected controller/endpoint count chưa cập nhật.

Đừng xóa coverage assertion để làm test pass; hoàn thiện mapping tương ứng.

## Khi cần báo lỗi cho backend

Cung cấp:

- module, controller/action và HTTP method;
- timestamp/timezone;
- status, response message và correlation/request ID;
- sanitized payload;
- expected vs actual theo controller contract;
- reproduction steps.

Không gửi password, JWT, refresh/reset token hoặc full sensitive entity payload.

