# Layout và route config

## Tổng quan

Route nghiệp vụ được khai báo tập trung tại
`src/app/router/config/route-config.tsx`. Không thêm từng page trực tiếp vào
`createBrowserRouter`. `buildConfiguredRoutes()` đọc config, gắn layout và guard
tương ứng, sau đó tạo cây route cho React Router.

Thư mục router được đóng gói như sau:

```text
src/app/router/
├── index.tsx             # entry point duy nhất ở ngoài cùng
└── config/
    ├── route-config.tsx  # nơi dev khai báo route/navigation
    ├── route-types.ts
    ├── route-builder.tsx
    └── ...               # hạ tầng nội bộ của router
```

`index.tsx` chỉ khởi tạo `RouterProvider` và public các guard cần thiết. Các file
hỗ trợ không đặt rải rác ở ngoài cùng.

Mọi URL nghiệp vụ nằm dưới locale:

```text
/:language/<path>
```

Ví dụ: `/vi/management`, `/en/teaching`. Hai URL cũ `/` và `/login` chỉ làm
nhiệm vụ chuyển hướng sang locale canonical.

## Các layout

| Giá trị | Component | Dùng cho | Guard mặc định |
| --- | --- | --- | --- |
| `AppLayout.User` | `UserLayout` | Trang public/user | Không |
| `AppLayout.Admin` | `AdminLayout` | Admin và Maintainer | `AdminOrMaintainer` |
| `AppLayout.Instructor` | `InstructorLayout` | Instructor | `InstructorOnly` |
| `AppLayout.Standalone` | Không có shell | Login, not-found | Không |

Nếu không truyền `layout`, route dùng `AppLayout.User`. `AdminLayout` và
`InstructorLayout` dùng chung dashboard shell responsive; `UserLayout` có
navbar, content và footer. Trạng thái sidebar/drawer là local UI state, không
lưu vào auth store.

## Contract của một route

```ts
interface AppRouteConfig {
  id: string
  path?: string
  index?: boolean
  titleKey: RouteTitleKey
  element: ReactNode
  layout?: AppLayout
  requireAuth?: boolean
  policy?: AuthorizationPolicy
  favicon?: string
  navigationIcon?: ReactNode
  breadcrumbParentId?: string
  showInBreadcrumb?: boolean
}
```

Ý nghĩa:

| Field | Quy tắc |
| --- | --- |
| `id` | Duy nhất, ổn định; menu và breadcrumb tham chiếu bằng ID này |
| `path` | Path tương đối, không thêm `/vi` hoặc `/en` |
| `index` | Dùng cho trang gốc của locale; không khai báo đồng thời với `path` |
| `titleKey` | Key con của `routes` trong `en.json` và `vi.json` |
| `element` | Page đã lazy load từ `route-components.ts` |
| `layout` | Mặc định là `AppLayout.User` |
| `requireAuth` | Chỉ cần đăng nhập; áp dụng cho route thuộc User layout |
| `policy` | Policy chặt hơn hoặc policy riêng của route |
| `favicon` | Tùy chọn; mặc định `/favicon.svg` |
| `navigationIcon` | Icon React cho menu; khác với favicon |
| `breadcrumbParentId` | ID route cha logic khi URL không biểu diễn nesting |
| `showInBreadcrumb` | Mặc định `true` |

Không dùng một field `icon` chung cho cả favicon và menu: favicon là URL asset,
còn icon điều hướng là React node.

## Khai báo page mới

Ví dụ thêm màn hình quản lý người dùng tại `/vi/management/users`.

### 1. Tạo page trong feature

```text
src/features/admin/user-management/user-list/
├── pages/
│   └── user-list.tsx
├── hooks/
└── _components/
```

Không tạo lại `src/pages` và không bắt buộc tạo `index.ts` cho màn hình.

### 2. Khai báo lazy component

Trong `src/app/router/config/route-components.ts`:

```tsx
export const UserListPage = lazy(
  () => import('@/features/admin/user-management/user-list/pages/user-list'),
)
```

File page phải `export default` component để tương thích `lazy()`.

### 3. Khai báo title i18n

Thêm giá trị vào `RouteTitleKey`, sau đó khai báo cùng key dưới `routes` trong
cả `src/shared/i18n/locales/vi.json` và
`src/shared/i18n/locales/en.json`.

```ts
export const RouteTitleKey = {
  // ...
  UserManagement: 'userManagement',
} as const
```

```json
{
  "routes": {
    "userManagement": "Quản lý người dùng"
  }
}
```

### 4. Thêm route config

```tsx
{
  id: 'management-users',
  path: 'management/users',
  titleKey: RouteTitleKey.UserManagement,
  element: <UserListPage />,
  layout: AppLayout.Admin,
  breadcrumbParentId: 'management',
}
```

Route Admin tự kế thừa policy `AdminOrMaintainer`. Nếu chỉ Admin được truy cập,
khai báo thêm:

```tsx
policy: AuthorizationPolicy.AdminOnly
```

Route User cần đăng nhập nhưng không yêu cầu role dùng:

```tsx
layout: AppLayout.User,
requireAuth: true,
```

Route Instructor tự kế thừa `InstructorOnly` khi dùng
`layout: AppLayout.Instructor`.

### 5. Thêm vào navigation nếu cần

Thêm route ID vào đúng danh sách trong `route-config.tsx`:

```ts
export const ADMIN_NAVIGATION_ROUTE_IDS = [
  'management',
  'management-users',
] as const
```

Menu lấy label, path và icon từ chính route config. Không viết lại path hoặc
title trong layout. Route vẫn hoạt động nếu không được đưa vào menu.

### 6. Kiểm tra

```bash
npm run lint
npm test
npm run build
```

Cần test thêm khi thay đổi grouping, policy mặc định hoặc metadata route.

## Title, favicon và breadcrumb

`RouteHead` đọc metadata của match sâu nhất:

- `document.title` được dịch lại khi locale thay đổi;
- favicon dùng `route.favicon`, nếu thiếu dùng `/favicon.svg`;
- breadcrumb dùng `breadcrumbParentId`, nên hỗ trợ cả URL phẳng;
- route có `showInBreadcrumb: false` không hiển thị breadcrumb.

Title key phải tồn tại ở cả hai locale. Không truyền text đã dịch trực tiếp vào
route config.

## Điều hướng theo role sau login

Nếu `returnUrl` nội bộ hợp lệ tồn tại, login luôn ưu tiên URL đó. Nếu không có,
landing page được chọn theo thứ tự:

1. Admin hoặc Maintainer: `/management`;
2. Instructor: `/teaching`;
3. User hoặc không có role chuyên biệt: `/`.

Path được `useLocaleRouter()` thêm locale hiện tại trước khi navigate. Không tự
nối `/${language}` trong page hay component.

## Phân quyền và giới hạn bảo mật

- `AppLayout.Admin` và `AppLayout.Instructor` đã có guard mặc định.
- `policy` trên route có thể làm quyền chặt hơn layout, không nên làm lỏng hơn.
- Sai quyền render not-found; anonymous được chuyển tới login kèm `returnUrl`.
- Ẩn menu không phải là authorization. Backend vẫn phải enforce policy.
- Không kiểm tra role bằng chuỗi trong page; dùng `AuthorizationPolicy`,
  `RequirePolicy` hoặc `useAuthorization()`.

## File liên quan

| File | Trách nhiệm |
| --- | --- |
| `index.tsx` | Entry point duy nhất: browser router và public guard exports |
| `config/route-types.ts` | Layout, title key và contract config/metadata |
| `config/route-config.tsx` | Danh sách route và danh sách navigation |
| `config/route-components.ts` | Lazy import page |
| `config/layout-components.ts` | Lazy import layout |
| `config/route-builder.tsx` | Chuyển config thành route tree và guard |
| `config/route-navigation.ts` | Menu selection và breadcrumb |
| `config/route-head.tsx` | Document title và favicon |
| `config/locale-routing.tsx` | Locale boundary và canonical redirect |

## Checklist route mới

- Page nằm trong `features`, không nằm trong `src/pages`.
- Component được lazy import.
- `id` duy nhất và `path` không chứa locale.
- Title key có ở cả `vi.json` và `en.json`.
- Layout và policy đúng nhóm người dùng.
- Route ID được thêm vào navigation nếu cần.
- Breadcrumb parent tồn tại nếu được khai báo.
- Không hardcode localized URL, title hay role trong component.
- Lint, test và build đều pass.
