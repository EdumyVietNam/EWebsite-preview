# Edumy Web developer documentation

Thư mục này là nguồn tài liệu vận hành chính thức cho frontend `EWebsite`. Code
luôn là nguồn sự thật cuối cùng; khi thay đổi kiến trúc, contract hoặc hành vi
runtime, pull request phải cập nhật tài liệu liên quan trong cùng thay đổi.

## Lộ trình đọc

### Developer mới

1. [Getting started](./getting-started.md)
2. [Kiến trúc](./architecture.md)
3. [Architecture decisions](./architecture-decisions.md)
4. [Convention và quy trình phát triển](./development-workflow.md)
5. [State management](./state-management.md)

### Làm việc với backend/API

1. [Types và backend contracts](./types-and-contracts.md)
2. [Axios/API layer](./api-layer.md)
3. [TanStack React Query](./react-query.md)
4. [Xử lý lỗi](./error-handling.md)
5. [API reference](./api-reference.md)
6. [Backend contract audit](./backend-contract-audit.md)

### Làm việc với đăng nhập và quyền

1. [Authentication](./authentication.md)
2. [Authorization và routing](./authorization-and-routing.md)
3. [Layout và route config](./layouts-and-route-config.md)
3. [Security](./security.md)

### Hoàn thiện và phát hành

1. [Form và validation](./forms-and-validation.md)
2. [Toast notification](./toast.md)
3. [Internationalization](./internationalization.md)
4. [Styling và UI](./styling-and-ui.md)
5. [Design tokens](./design-tokens.md)
6. [Button dùng chung](./buttons/README.md)
7. [Trang preview Design System](./component-preview.md)
8. [Configuration và deployment](./configuration-and-deployment.md)
9. [Troubleshooting](./troubleshooting.md)

## Bản đồ tài liệu

| Tài liệu | Dùng khi |
| --- | --- |
| [Getting started](./getting-started.md) | Cài đặt, chạy, build và kiểm tra môi trường |
| [Kiến trúc](./architecture.md) | Chọn đúng layer và hiểu dependency direction |
| [Architecture decisions](./architecture-decisions.md) | Hiểu quyết định kỹ thuật và cách ghi ADR mới |
| [Convention và workflow](./development-workflow.md) | Tạo feature/page/API mới và review PR |
| [State management](./state-management.md) | Chọn local state, Zustand hay React Query |
| [Types và contracts](./types-and-contracts.md) | Thêm entity, DTO, VM, enum hoặc wire type |
| [Axios/API layer](./api-layer.md) | Khai báo endpoint, upload/download, cancellation và interceptor |
| [React Query](./react-query.md) | Query key, options factory, mutation và invalidation |
| [Authentication](./authentication.md) | Login, token store, hydrate, refresh và logout |
| [Authorization và routing](./authorization-and-routing.md) | Route guard, policy và ẩn/hiện action |
| [Layout và route config](./layouts-and-route-config.md) | Khai báo route metadata, layout, menu và breadcrumb |
| [Form và validation](./forms-and-validation.md) | React Hook Form, Zod và backend field errors |
| [Toast notification](./toast.md) | Hiển thị lỗi form API bằng toast toàn cục |
| [Thông báo](./notifications.md) | SignalR, chuông thông báo và trạng thái đã đọc |
| [Audit chức năng student](./audit/README.md) | Bản đồ màn hình, flow nghiệp vụ và trạng thái để bàn giao thiết kế mobile |
| [Khóa học và luồng học](./course-learning.md) | Danh mục, nội dung bài học, media và tiến độ cá nhân |
| [Internationalization](./internationalization.md) | Cấu hình i18next và thêm bản dịch an toàn |
| [Xử lý lỗi](./error-handling.md) | Hiển thị lỗi HTTP nhất quán |
| [Styling và UI](./styling-and-ui.md) | Tailwind, Ant Design và SCSS |
| [Design tokens](./design-tokens.md) | Sử dụng typography và màu trong Tailwind, SCSS, TypeScript, Ant Design |
| [Button dùng chung](./buttons/README.md) | Chọn variant, dùng icon/badge và các props kế thừa Ant Design |
| [Trang preview Design System](./component-preview.md) | Preview token/component và checklist bắt buộc khi thêm shared UI |
| [Configuration và deployment](./configuration-and-deployment.md) | Env, build, reverse proxy và release |
| [Security](./security.md) | Threat boundaries và checklist bảo mật |
| [Troubleshooting](./troubleshooting.md) | Chẩn đoán lỗi thường gặp |
| [API reference](./api-reference.md) | Tra cứu controller và method frontend |
| [Backend contract audit](./backend-contract-audit.md) | Đối chiếu audit và backend drift đã biết |

## Quy tắc duy trì tài liệu

- Tất cả tài liệu trong `docs/` dùng Markdown (`.md`).
- Ví dụ phải dùng public exports thực tế của dự án, ưu tiên alias `@/`.
- Không sao chép bí mật, token thật hoặc dữ liệu production vào tài liệu.
- Thêm/sửa endpoint phải cập nhật `api-reference.md` và, nếu contract thay đổi,
  cập nhật `backend-contract-audit.md`.
- Thêm policy, role hoặc flow xác thực phải cập nhật cả tài liệu authentication,
  authorization và security.
- Lệnh trước khi merge: `npm run lint`, `npm run build`.

## Trạng thái hiện tại

- 4 Axios clients: Authentication, Course, Payment và System.
- 39 API object, 223 API methods và query/mutation options tương ứng.
- JWT lưu bằng Zustand persistence; access token được decode để phục vụ UI.
- Refresh token sử dụng single-flight và mỗi request chỉ retry tối đa một lần.
- Router được sinh từ route config, hỗ trợ User, Admin/Maintainer, Instructor và
  Standalone layout; `/system-admin` và `/instructor-panel` đã có policy guard.
- `shared/ui` cung cấp toast lỗi toàn cục cho form mutation opt-in qua
  `meta.showErrorToast`.
- Runtime i18n hỗ trợ `vi/en`, tự chọn và persist ngôn ngữ, đồng thời gửi
  `Accept-Language` tới backend; xem tài liệu internationalization khi thêm key.
