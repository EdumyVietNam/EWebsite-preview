# Edumy Web

Hệ thống quản lý đào tạo thông minh — Enterprise-grade Learning Management System.

## Tech Stack

| Layer        | Technology                 | Version       |
| ------------ | -------------------------- | ------------- |
| Framework    | React                      | ^19.2         |
| Build tool   | Vite                       | ^8.0          |
| Language     | TypeScript                 | ~6.0 (strict) |
| Styling      | Tailwind CSS v4 + SCSS     | ^4.3 / ^1.101 |
| UI Kit       | Ant Design                 | ^6.4          |
| HTTP Client  | Axios                      | ^1.18         |
| State        | Zustand                    | ^5.0          |
| Server state | TanStack React Query       | ^5.101        |
| Forms        | React Hook Form + Zod      | ^7.80 / ^4.4  |
| Routing      | React Router               | ^7.18         |
| i18n         | i18next                    | ^26.3         |
| Linting      | ESLint + typescript-eslint | ^10.3         |

## Quick Start

```bash
# 1. Clone và cd vào project
cd edumy-web

# 2. Cài dependencies
npm install

# 3. Chạy dev server
npm run dev

# 4. Mở trình duyệt
open http://localhost:5173
```

## Available Scripts

| Script            | Description                         |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start Vite dev server (HMR)         |
| `npm run build`   | TypeScript check + production build |
| `npm run preview` | Preview production build locally    |
| `npm run lint`    | Run ESLint trên toàn bộ source      |

## Project Structure

Project tổ chức code theo business feature thay vì tách riêng route-level page
thành một layer kỹ thuật.

```structure
src/
├── app/                    # Application initialization
│   ├── providers/          #  Provider composition (React Query, Ant Design)
│   ├── router/             #  React Router config với lazy loading
│   ├── layouts/            #  Layout components (public, protected)
│   ├── store/              #  App-level store configuration
│   └── styles/             #  Global styles (Tailwind + SCSS)
│
├── widgets/                # Reusable page sections
│   ├── header/             # Thanh header
│   ├── sidebar/            # Sidebar navigation
│   └── page-header/        # Tiêu đề trang (nếu có)
│
├── features/               # Business actions (use cases)
│   ├── auth/               # Đăng nhập, đăng xuất
│   ├── common/             # Home, not-found và màn hình dùng chung
│   ├── courses/            # Tạo/sửa/xóa khóa học
│   └── theme/              # Chuyển đổi theme
│
├── entities/               # Backend-aligned business contracts
│   ├── models/             # Canonical shared database entity graph
│   ├── dtos/               # One request/DTO per kebab-case folder
│   └── viewmodels/         # One response/VM per kebab-case folder
│
├── shared/                 # Reusable technical infrastructure
│   ├── api/                # Axios instance + interceptors + endpoints
│   ├── assets/             # Static assets (images, icons)
│   ├── config/             # App configuration (env, constants)
│   ├── constants/          # Global constants
│   ├── hooks/              # Shared React hooks
│   ├── lib/                # Utility functions
│   ├── stores/             # Zustand stores (global state)
│   ├── types/              # Shared TypeScript types
│   ├── ui/                 # UI primitives (Button, Input, Spinner)
│   └── utils/              # Pure utility functions (cn, format)
│
└── main.tsx                # Entry point
```

## Architecture Layers & Dependency Rules

FSD enforce **strict one-way dependency** between layers:

```structure
app → features → widgets → entities → shared
```

- **app** có thể import bất kỳ layer nào
- **features** chứa các page/use case và import widgets, entities, shared
- **widgets** import features, entities, shared
- **entities** chỉ import shared
- **shared** không import gì từ layers khác

> ⚠️ **Quan trọng**: Không import ngược chiều (ví dụ: entities không được import features). Không import chéo giữa các slice cùng layer.

## Styling Strategy

CSS được chia làm 3 tầng rõ ràng:

### 1. Tailwind CSS (layout & spacing)

- Utility classes cho layout, spacing, typography, responsive
- Config qua `@theme` trong `src/app/styles/index.css`
- **Preflight bị skip** → không ảnh hưởng Ant Design components

### 2. Ant Design (complex UI)

- Components phức tạp: Table, Form, Modal, DatePicker, Select
- Theme custom qua `ConfigProvider` trong `src/app/providers/theme-provider.tsx`
- CSS-in-JS (hoàn toàn cách ly khỏi Tailwind)

### 3. SCSS (project custom styles)

- Variables & mixins trong `src/app/styles/`
- Dùng cho styles đặc thù không xử lý được bằng Tailwind utility
- Import qua `global.scss` ở entry point

## Routing

Route nghiệp vụ được khai báo tập trung trong
`src/app/router/route-config.tsx`; route builder trong `config/` tự
nhóm route theo layout và policy. Ngoài thư mục `config`, router chỉ giữ
`index.tsx` làm entry point. Không thêm page trực tiếp vào
`createBrowserRouter`.

```tsx
{
  id: 'management',
  path: 'system-admin',
  titleKey: RouteTitleKey.Management,
  element: <ManagementDashboardPage />,
  layout: AppLayout.Admin,
}
```

- Tất cả page được lazy load qua `config/route-components.ts`.
- Hỗ trợ User, Admin/Maintainer, Instructor và Standalone layout.
- Nếu không truyền `layout`, route dùng User layout.
- Title, favicon và menu dùng chung metadata route; breadcrumb mặc định ẩn,
  bật theo từng route bằng `showInBreadcrumb: true`.
- URL canonical có prefix ngôn ngữ, ví dụ `/vi/system-admin`.

Hướng dẫn đầy đủ: [Layout và route config](./docs/layouts-and-route-config.md).

### Route authentication và role policy

Home và các trang nội dung public không cần guard. Layout Admin và Instructor tự
gắn policy mặc định; route User có thể dùng `requireAuth` hoặc `policy`:

```tsx
{
  id: 'account',
  path: 'account',
  titleKey: RouteTitleKey.Account,
  element: <AccountPage />,
  requireAuth: true,
}
```

- Khách mở route protected được chuyển tới `/login?returnUrl=...`.
- User đăng nhập nhưng sai role nhận trang 404.
- `useAuthorization()` dùng cùng policy để ẩn/hiện menu và action.
- Frontend chỉ decode JWT để điều khiển UX; backend `[Authorize]` vẫn bắt buộc
  kiểm tra quyền thật.
- JWT role dùng chuỗi `Admin`, `Maintainer`, `Instructor`, `User`; không dùng
  `SystemRole` dạng số của database để so sánh claim.

## State Management

| Type            | Tool                 | When to use                     |
| --------------- | -------------------- | ------------------------------- |
| Server state    | TanStack React Query | API data, caching, refetching   |
| Global UI state | Zustand              | Auth, theme, shared preferences |
| Local UI state  | React state          | Sidebar collapsed, drawer open  |
| Form state      | React Hook Form      | Form inputs, validation         |

### Nguyên tắc

- **Global state chỉ khi thực sự cần** — prefer React Query cho server data
- Mỗi feature slice quản lý state riêng, không nhồi nhét vào global store
- Auth store tách biệt khỏi business stores

## API Layer

Dự án có bốn Axios client độc lập trong `shared/api/axios.ts`. Mỗi backend
controller có một API object tương ứng trong `entities/apis`:

```ts
import { authApi } from "@/entities/apis/authen-module/auth.api";
import { courseApi } from "@/entities/apis/course-module/course.api";
import type { LoginRequest } from "@/entities/dtos/login-request";

const login = (payload: LoginRequest) => authApi.login(payload);

const controller = new AbortController();
const course = await courseApi.getById(10, { signal: controller.signal });
```

Trong component/feature, ưu tiên dùng options factory để query key, API call và
cache invalidation luôn đồng bộ:

```tsx
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { chatQueryOptions } from "@/entities/queries/system-module/chat.query";
import {
  courseMutationOptions,
  courseQueryOptions,
} from "@/entities/queries/course-module/course.query";

const courseQuery = useQuery(courseQueryOptions.getById(courseId));
const messagesQuery = useInfiniteQuery(
  chatQueryOptions.getMessages({ conversationId }),
);

const queryClient = useQueryClient();
const updateCourse = useMutation(courseMutationOptions.update(queryClient));
```

- Không khai báo query key dạng array trực tiếp trong component.
- Endpoint đọc dùng `*QueryOptions`; endpoint tạo/sửa/xóa/upload/download dùng
  `*MutationOptions`.
- Mutation options tự invalidate các list/detail liên quan sau khi backend trả
  thành công. System Course/Exam đồng thời invalidate cache Course module.
- Payment status và background job tự polling mỗi 3 giây và dừng khi đạt trạng
  thái kết thúc.
- Login/logout vẫn để feature cập nhật token trong Zustand; query layer không
  ghi vào auth store.

- Request interceptor tự đọc access token mới nhất từ Zustand và gắn
  `Authorization: Bearer <token>`.
- `request<T>()` unwrap global response `{ success, error, data }` và trả thẳng
  `T`; response `204` trả về `undefined`, còn anonymous wrapper lồng nhau được
  giữ nguyên trong `T`.
- Response `401` dùng refresh-token single-flight, cập nhật Zustand và retry
  request cũ đúng một lần. Nếu refresh thất bại, auth state và React Query cache
  được xóa rồi app phát event `auth:unauthorized`.
- Axios luôn gắn access token nếu Zustand đang có token; request vẫn được gửi
  bình thường khi chưa đăng nhập.
- Dùng `skipTokenRefresh: true` cho các auth lifecycle request như
  login/register/refresh/logout để không kích hoạt refresh không cần thiết hoặc
  tạo vòng lặp. Kết hợp `skipAuthFailureHandling: true` nếu lỗi `401` của request
  đó không được phép xóa phiên hiện tại.
- `getApiError(error)` chuẩn hóa lỗi HTTP, validation, network, timeout và
  cancellation thành `ApiError` để hiển thị trên UI.
- `buildEndpoint('/courses/:id', { id })` hỗ trợ dựng dynamic endpoint an toàn.
- API upload nhận `UploadApiCallOptions` để theo dõi tiến độ; API download trả
  về `Blob`.
- Request/response và wire types dùng chung được import trực tiếp từ file khai
  báo trong `@/entities/dtos`, `@/entities/viewmodels` hoặc `@/shared/types`.

Token được lưu qua Zustand store:

```ts
import { useAuthStore } from "@/shared/stores/auth";

useAuthStore.getState().setTokens({ accessToken, refreshToken });
useAuthStore.getState().clearTokens();
```

## Environment Variables

Sao chép `.env.example` thành `.env` nếu cần thay đổi URL mặc định:

```env
VITE_AUTH_API_BASE_URL=https://production.nhathungdev.site/authen-module
VITE_PAYMENT_API_BASE_URL=https://production.nhathungdev.site/payment-module
VITE_SYSTEM_API_BASE_URL=https://production.nhathungdev.site/system-module
VITE_COURSE_API_BASE_URL=https://production.nhathungdev.site/course-module
```

## Path Alias

Sử dụng `@` thay cho relative import:

```tsx
// ✅ Đúng
import { courseApiClient } from "@/shared/api/axios";
import { LoginForm } from "@/features/auth/login/_components/login-form";

// ❌ Sai
import { courseApiClient } from "../../../shared/api/axios";
```

Config trong `tsconfig.app.json` và `vite.config.ts`.

## Development Conventions

### Case & Type Rules

#### Files

| Category              | Convention        | Example                           |
| --------------------- | ----------------- | --------------------------------- |
| React components      | `PascalCase.tsx`  | `LoginForm.tsx`, `UserAvatar.tsx` |
| Hooks                 | `camelCase.ts`    | `useAuth.ts`, `useDebounce.ts`    |
| Utilities / helpers   | `camelCase.ts`    | `formatDate.ts`, `cn.ts`          |
| Constants / config    | `camelCase.ts`    | `endpoints.ts`, `env.ts`          |
| Types                 | `camelCase.ts`    | `api.ts`, `user.ts`               |
| Module entry có logic | `index.ts`        | `router/index.tsx`                |
| SCSS partials         | `_camelCase.scss` | `_variables.scss`, `_mixins.scss` |

#### Types & Interfaces

| Category           | Convention   | Prefix/Suffix     | Example                                    |
| ------------------ | ------------ | ----------------- | ------------------------------------------ |
| Interface (entity) | `PascalCase` | —                 | `User`, `Course`, `Department`             |
| Type (entity)      | `PascalCase` | —                 | `UserRole`, `CourseStatus`                 |
| Request DTO        | `PascalCase` | suffix `Request`  | `LoginRequest`, `CreateCourseRequest`      |
| Response DTO       | `PascalCase` | suffix `Response` | `AuthResponse`, `PagingResponse`           |
| Props (component)  | `PascalCase` | suffix `Props`    | `UserAvatarProps`, `ButtonProps`           |
| API wrapper        | `PascalCase` | prefix `Api`      | `ApiResponse`, `ApiError`                  |
| Zustand state      | `PascalCase` | suffix `State`    | `AuthState`, `ThemeState`                  |
| Enum values        | `PascalCase` | —                 | `UserRole.Admin`, `CourseStatus.Published` |

#### Variables & Functions

| Category          | Convention                         | Example                                  |
| ----------------- | ---------------------------------- | ---------------------------------------- |
| Local variables   | `camelCase`                        | `userList`, `isLoading`                  |
| Functions         | `camelCase` (verb prefix)          | `getUserDisplayName()`, `setTokens()`    |
| Event handlers    | `camelCase` (handle prefix)        | `handleSubmit`, `handleChange`           |
| Booleans          | `camelCase` (is/has/should prefix) | `isAuthenticated`, `hasError`            |
| React Query keys  | `UPPER_SNAKE_CASE`                 | `QUERY_KEYS.USER`, `QUERY_KEYS.COURSES`  |
| Zustand selectors | `camelCase`                        | `useAuthStore((s) => s.isAuthenticated)` |

#### Constants

| Category              | Convention                         | Example                     |
| --------------------- | ---------------------------------- | --------------------------- |
| App-wide constants    | `UPPER_SNAKE_CASE`                 | `STORAGE_KEYS.ACCESS_TOKEN` |
| Enum-like object keys | `UPPER_SNAKE_CASE`                 | `ENDPOINTS.AUTH.LOGIN`      |
| Config values         | `camelCase`                        | `appConfig.apiBaseUrl`      |
| Environment variables | `UPPER_SNAKE_CASE` (VITE\_ prefix) | `VITE_AUTH_API_BASE_URL`    |

#### CSS / SCSS

| Category              | Convention            | Example                            |
| --------------------- | --------------------- | ---------------------------------- |
| CSS custom properties | `kebab-case`          | `--color-primary`, `--font-sans`   |
| SCSS variables        | `kebab-case` (with $) | `$color-primary`, `$breakpoint-md` |
| SCSS mixins           | `kebab-case`          | `respond-to(sm)`                   |
| Tailwind utilities    | `kebab-case`          | `flex`, `items-center`, `gap-4`    |
| CSS class names       | `kebab-case`          | `.page-header`, `.user-card`       |

#### React Component Patterns

```tsx
// File: SubmitButton.tsx
interface SubmitButtonProps {
  loading?: boolean;
  onSuccess?: () => void;
}

// Component: PascalCase, function declaration
const SubmitButton: FC<SubmitButtonProps> = ({
  loading = false,
  onSuccess,
}) => (
  <button disabled={loading} onClick={onSuccess}>
    {loading ? "Đang xử lý..." : "Lưu"}
  </button>
);

export default SubmitButton;
```

### Code style

- TypeScript strict mode — không dùng `any`
- Import trực tiếp từ file khai báo; chỉ `src/shared/icons/index.ts` dùng barrel được generate
- Component là function + FC type, không dùng class components
- Form validation bằng Zod schema
- Import chỉ dùng path alias `@/`

### Folder conventions

- Không tạo `index.ts` chỉ để re-export; giữ `index.ts` nếu file chứa logic hoặc type thật
- UI files trong `ui/` subfolder
- Types trong `types/` subfolder
- API services trong `api/` subfolder
- Business logic helpers trong `model/` subfolder
