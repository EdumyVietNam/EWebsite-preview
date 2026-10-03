# Layout và route config

## Tổng quan

Route nghiệp vụ được khai báo tập trung tại
`src/app/router/route-config.tsx`. Không thêm page nghiệp vụ trực tiếp vào
`createBrowserRouter`. Hàm `buildConfiguredRoutes()` đọc config, gắn layout,
guard và metadata, sau đó tạo cây route cho React Router.

Cấu trúc router hiện tại:

```text
src/app/router/
├── index.tsx                      # Khởi tạo browser router
├── route-config.tsx               # Route và danh sách navigation
└── config/
    ├── layout-components.ts       # Lazy import layout
    ├── locale-routing.tsx         # Locale boundary và redirect canonical
    ├── route-builder.tsx          # Tạo route tree, layout và guard
    ├── route-components.ts        # Lazy import page
    ├── route-guards.tsx           # RequireAuth và RequirePolicy
    ├── route-head.tsx             # Title và favicon
    ├── route-navigation.ts        # Menu và breadcrumb
    └── route-types.ts             # Contract route và metadata
```

`src/app/router/index.tsx` sở hữu `createBrowserRouter`, render
`RouterProvider` qua `AppRouter`. Nếu cần dùng guard ngoài route builder, import
trực tiếp từ `src/app/router/config/route-guards.tsx`.

## Route tree và locale

Route tree cấp cao hiện tại:

```text
/
└── CanonicalLocaleRedirect

/login
└── CanonicalLocaleRedirect

/:language
└── LocaleBoundary
    └── RootLayout
        └── buildConfiguredRoutes(appRoutes)

*
└── NotFoundPage
```

Mọi URL nghiệp vụ nằm dưới locale:

```text
/:language/<path>
```

Ví dụ: `/vi/system-admin`, `/en/instructor-panel`.

- `/` và `/login` chuyển hướng sang URL có locale, đồng thời giữ nguyên query
  string và hash.
- Locale ưu tiên language preference đã lưu, sau đó đến ngôn ngữ trình duyệt;
  nếu không khớp thì dùng mặc định `vi`.
- `LocaleBoundary` đồng bộ i18n với `:language` trong URL trước khi render route
  con.
- Locale không được hỗ trợ render `NotFoundPage`.
- `useLocaleRouter().buildPath()` là cách chuẩn để tạo URL nội bộ có locale.
- `LanguageSwitcher` thay locale trong URL hiện tại và giữ nguyên query string,
  hash.

Không tự nối `/${language}` trong page hoặc component.

## Route hiện có

Các nhóm route được khai báo trong `src/app/router/route-config.tsx`:

| Nhóm           | Route tiêu biểu                                                           | Layout       | Quyền truy cập                                         |
| -------------- | ------------------------------------------------------------------------- | ------------ | ------------------------------------------------------ |
| Public         | `home`, `instructors`, `help-center`, `courses`, `course-detail`, `exams` | `User`       | Không cần đăng nhập                                    |
| User           | `cart`, `course-learn`, `profile` và các route `profile-*`                | `User`       | `requireAuth: true`                                    |
| Xác thực       | `login`, `register`, đặt lại mật khẩu và callback                         | `Standalone` | Không có guard mặc định                                |
| Quản trị       | `management`, `admin-*`                                                   | `Admin`      | Admin hoặc Maintainer; một số route có policy chặt hơn |
| Giảng viên     | `teaching`                                                                | `Instructor` | Instructor                                             |
| Không tìm thấy | `not-found`                                                               | `Standalone` | Không có guard mặc định                                |

Page được lazy import từ `config/route-components.ts`. Hiện tất cả route
đều không khai báo `showInBreadcrumb` hoặc `breadcrumbParentId`, vì vậy không
layout nào hiển thị breadcrumb. Hai field này được giữ trong contract để bật
theo từng route khi cần.

## Các layout

User Profile certificates: route ID `profile-certificates`, relative path
`profile/certificates`, `AppLayout.User`, `requireAuth: true`, with localized
`RouteTitleKey.ProfileCertificates`. Lazy page:
`features/user/certificates/list/pages/certificates.tsx`. It reuses
ProfileCollectionLayout/ProfileSidebar and remains in UserLayout's public header
and footer. Existing RequireAuth/LoginRedirect preserves path/query/hash in
returnUrl for anonymous deep links; no Public policy or new auth guard is used.

Sidebar order is Exams → Certificates → Payment history. The certificate list
has Skeleton/aria-busy, ProfileEmptyState and ApiErrorState/retry. Preview uses the
shared Dialog; keyed PDF content unmounts on selection/close/account change,
aborts its request and revokes Object URLs. Retry hides previous results, and
late aborted responses never create a URL. Dialog stays mounted so its normal
focus restoration/Escape behavior remains available.

Responsive uses the existing Profile 900px layout switch, card stacking at
700px and compact preview at 640px. Widths are fluid with min-width: 0 and
overflow-wrap; iframe is 100% wide with viewport-relative height. Browser-native
PDF rendering varies on mobile; iframe onLoad/onError cannot diagnose every
failure inside a browser's PDF engine.

Manual verification (both vi/en): 1440×900, 1366×768, 1024×768, 768×1024,
390×844, 375×812 and 320×568. Check document horizontal overflow, long course
titles/certificate numbers, touch actions, keyboard focus/Escape/return focus,
and dialog scrolling. Test authenticated list/PDF, loading/empty/list error,
404/500/retry, close during download, A→B with A finishing last, tab navigation,
deep-link reload, anonymous returnUrl, expired token recovery and logout cleanup.
Local Course base URL is configured with VITE_COURSE_API_BASE_URL; no credentials
or fixture IDs belong in production code. The repository has no automated UI
test framework; use existing build/lint plus local browser integration.

| Giá trị                | Component            | Dùng cho            | Guard mặc định      |
| ---------------------- | -------------------- | ------------------- | ------------------- |
| `AppLayout.User`       | `UserLayout`         | Trang public/user   | Không               |
| `AppLayout.Admin`      | `AdminLayout`        | Admin và Maintainer | `AdminOrMaintainer` |
| `AppLayout.Instructor` | `InstructorLayout`   | Instructor          | `InstructorOnly`    |
| `AppLayout.Standalone` | Không có shell riêng | Login, not-found    | Không               |

Nếu không truyền `layout`, route dùng `AppLayout.User`.

`RootLayout` luôn nằm bên trong locale boundary và chịu trách nhiệm:

- render `RouteHead` để đồng bộ title/favicon;
- cung cấp `Suspense` fallback chung cho các page và layout lazy;
- render nhánh route hiện tại qua `Outlet`.

`UserLayout` có navbar responsive, content và footer lấy từ thiết kế
`Design/Web/Home`. Navbar liên kết tới các route public và giỏ hàng; các tính
năng chưa có route hoặc chưa hoàn thiện được hiển thị ở trạng thái chưa khả dụng. Menu
mobile nằm trong drawer. Khu vực tài khoản lấy user từ auth store và dùng
luồng logout hiện có. Header và vùng content dùng chung gutter ngang; khi
route bật `leftSide`/`rightSide`, ba vùng nội dung vẫn nằm trong gutter này.
Route `/instructors` giới thiệu chương trình giảng viên cho khách/học viên;
người có role `Instructor` được chuyển tới `/instructor-panel`.

Header dùng `src/widgets/global-search/global-search.tsx` để tìm Course + Exam.
Từ 1400px, input và dropdown nằm trong header; dưới 1400px, nút tìm kiếm mở
Drawer phía trên (bao gồm khoảng laptop 1200–1399px). Drawer và danh sách có
giới hạn viewport, cuộn dọc; tiêu đề dài có ellipsis.
Widget debounce 350ms bằng effect/timer; keyword trim rỗng không request và
không hiện dropdown desktop. Khi nhập keyword mới, kết quả cũ bị ẩn ngay;
TanStack Query truyền AbortSignal để hủy request không còn observer.
Các trạng thái gồm Initial, Typing, Loading (Skeleton), Results, Empty và
Error (ApiErrorState compact với retry keyword hiện tại). Search không slice
kết quả; backend bảo đảm tổng tối đa 10.
`UserLayout` resolve route ID `course-detail`/`exam-detail` bằng
`getAppRouteById`, `getAppRoutePath`, `generatePath` và
`useLocaleRouter().buildPath()`, rồi truyền resolver xuống widget.
Widget không import app/router. Chọn kết quả đóng search và reset input;
navigation/đổi locale remount search bằng location key.

Checklist kiểm tra thủ công sau `npm run dev` (repository chưa có browser/E2E
test framework):

1. Mở `/vi` và `/en`; focus/mở search khi rỗng hoặc nhập toàn whitespace.
   Network không có request `/api/v2/Search`; desktop không hiện dropdown rỗng.
2. Nhập nhanh nhiều ký tự; chỉ request keyword cuối sau khoảng 350ms. Dùng
   network throttling để kiểm tra Typing, Skeleton Loading; đổi keyword phải
   ẩn kết quả cũ, response cũ không được ghi đè keyword mới.
3. Tìm Course, Exam và keyword khớp cả hai; kiểm tra title, thumbnail/icon dự
   phòng, nhãn từng loại, tổng không vượt 10. Thử hoa/thường, tiếng Việt có/không
   dấu, trim, whitespace, `C#`, `.NET` bằng dữ liệu backend thực tế.
4. Tìm keyword không tồn tại để thấy Empty. Block riêng Search request trong
   DevTools để thấy Error; bỏ block và Retry phải dùng keyword hiện tại.
   Clear input trở về Initial ngay; cancellation không hiện lỗi.
5. Click Course/Exam và kiểm tra URL đúng `/vi` hoặc `/en` cùng route detail,
   search đóng/reset. Nếu hai loại cùng numeric ID, vẫn có hai item/link riêng.
   Thử Tab, ArrowUp/ArrowDown, Enter và Escape.
6. Kiểm tra 1920/1440/1400px (input/dropdown), 1366/1280/1200px (nút/Drawer),
   1024/768px và 390/375/320px. Thử cả anonymous và signed-in với tên dài,
   tiêu đề dài và 10 kết quả; Header không đổi chiều cao, overlay không bị che,
   danh sách cuộn dọc, không xuất hiện thanh cuộn ngang. Trong DevTools,
   `document.documentElement.scrollWidth <= document.documentElement.clientWidth`
   phải đúng ở trạng thái mở/đóng search; đổi breakpoint khi search đang mở.

`AdminLayout` và `InstructorLayout` dùng cùng kiểu shell: sidebar trên desktop,
drawer trên mobile, vùng breadcrumb tùy chọn trong `main`, language switcher và footer. Admin sidebar có
các nhóm quyền, 12 danh mục `CAT_` từ SystemManagementModule, khóa học, đề thi
và doanh thu. Có thể nhấn tiêu đề nhóm để mở/đóng các nav item; mục chưa có
màn hình nghiệp vụ được hiển thị disabled và không có route. Trạng thái drawer
và nhóm menu là local UI state, không lưu trong auth store.
Instructor sidebar liên kết mục thống kê doanh thu tới
`/instructor-panel/revenue`; route này dùng `InstructorOnly` và lấy báo cáo từ
Payment module. Các mục khóa học/đề thi có route được liên kết theo route ID;
mục chưa có page vẫn ở trạng thái disabled.

Trong hồ sơ người dùng, `/profile/payments` yêu cầu đăng nhập và được liên kết
từ sidebar “Lịch sử thanh toán”. Đơn Pending còn hiệu lực dẫn về `/cart?order=`
để mở lại QR trong luồng giỏ hàng hiện có.

## Contract của một route

Contract trong `src/app/router/config/route-types.ts`:

```ts
interface AppRouteConfig {
  id: string;
  path?: string;
  index?: boolean;
  titleKey: RouteTitleKey;
  element: ReactNode;
  layout?: AppLayout;
  requireAuth?: boolean;
  policy?: AuthorizationPolicy;
  favicon?: string;
  navigationIcon?: ReactNode;
  breadcrumbParentId?: string;
  showInBreadcrumb?: boolean;
  leftSide?: boolean;
  rightSide?: boolean;
  leftSideContent?: ReactNode;
  rightSideContent?: ReactNode;
  noPadding?: boolean;
}
```

TypeScript chỉ kiểm tra kiểu dữ liệu. Các quy tắc như `id` duy nhất,
`breadcrumbParentId` không tạo vòng lặp hoặc chỉ khai báo một trong `path` và
`index` là contract dành cho developer; hiện chưa có runtime validation cho
những điều kiện này.

| Field                | Kiểu / bắt buộc                 | Quy tắc                                                                                   | Tác dụng                                                                   | Cách áp dụng trong dự án                                                                                                                                                                                               |
| -------------------- | ------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                 | `string`, bắt buộc              | Phải duy nhất, ổn định và không phụ thuộc ngôn ngữ                                        | Là định danh nội bộ của route                                              | `getAppRouteById()` dùng field này để tìm route; các danh sách navigation và `breadcrumbParentId` tham chiếu route bằng `id`. Đổi `id` phải cập nhật tất cả nơi tham chiếu                                             |
| `path`               | `string`, tùy chọn              | Dùng path tương đối như `system-admin/users`; không bắt đầu bằng `/` và không chứa locale | Xác định URL mà React Router sẽ match bên dưới `/:language`                | `route-builder` chuyển field này thành `RouteObject.path`; `getAppRoutePath()` thêm `/` ở đầu và `buildPath()` thêm locale khi tạo link. Phải có `path` nếu route không phải index                                     |
| `index`              | `boolean`, tùy chọn             | Chỉ đặt `true` cho route mặc định của một nhánh; không khai báo cùng `path`               | Cho phép route render tại URL gốc của locale, hiện là `/vi` hoặc `/en`     | Khi `index: true`, `createLeafRoute()` tạo `{ index: true }` và không dùng `path`. Nếu lỡ khai báo cả hai, `index` đang được ưu tiên và `path` bị bỏ qua                                                               |
| `titleKey`           | `RouteTitleKey`, bắt buộc       | Phải được thêm vào `RouteTitleKey` và tồn tại dưới `routes` trong cả `vi.json`, `en.json` | Cung cấp title đã dịch cho tab trình duyệt, menu và breadcrumb             | `RouteHead` tạo `Edumy \| <title>`; `useLayoutNavigation()` và `useRouteBreadcrumbs()` gọi `t(titleKey)` để tạo label tương ứng với locale hiện tại                                                                    |
| `element`            | `ReactNode`, bắt buộc           | Thông thường dùng component đã lazy import từ `config/route-components.ts`                | Là page thực tế được render khi route match và các guard cho phép truy cập | `createLeafRoute()` gán trực tiếp field này vào `RouteObject.element`; page lazy được render bên trong `Suspense` của `RootLayout`                                                                                     |
| `layout`             | `AppLayout`, tùy chọn           | Chọn một trong `User`, `Admin`, `Instructor`, `Standalone`; mặc định là `User`            | Quyết định shell giao diện, nhóm route và guard mặc định                   | `buildConfiguredRoutes()` nhóm route theo layout. User dùng `UserLayout`; Admin và Instructor dùng dashboard shell tương ứng; Standalone không có shell riêng                                                          |
| `requireAuth`        | `boolean`, tùy chọn             | Chỉ có hiệu lực với route `User` không khai báo `policy`                                  | Yêu cầu có session hợp lệ nhưng không giới hạn role                        | Route được đặt dưới `RequireAuth`. Nếu anonymous, guard chuyển tới login kèm `returnUrl`. Nếu khai báo đồng thời `policy`, `policy` được ưu tiên; riêng `Public` bỏ qua cả yêu cầu đăng nhập                           |
| `policy`             | `AuthorizationPolicy`, tùy chọn | Dùng enum policy, không dùng role string trực tiếp                                        | Giới hạn role hoặc mở công khai với `Public`                               | `Public` bỏ guard kể cả guard mặc định của Admin/Instructor layout. Các policy còn lại vẫn kiểm tra session và role; policy khác mặc định của layout là điều kiện bổ sung. Field này không được áp dụng cho Standalone |
| `favicon`            | `string`, tùy chọn              | Dùng URL asset mà browser truy cập được, thường từ `public`; mặc định `/favicon.png`      | Cho phép một route dùng favicon riêng                                      | `createRouteHandle()` ghi URL vào metadata; `RouteHead` lấy metadata của match sâu nhất và cập nhật thẻ `link[rel~="icon"]`                                                                                            |
| `navigationIcon`     | `ReactNode`, tùy chọn           | Dùng icon React từ `@/shared/icons`, không dùng URL favicon                               | Hiển thị icon cạnh label trong navigation                                  | `useLayoutNavigation()` cung cấp icon cho layout. Field này không tự đưa route vào menu; vẫn phải thêm `id` vào danh sách navigation tương ứng                                                                         |
| `breadcrumbParentId` | `string`, tùy chọn              | Phải trỏ tới một route `id` tồn tại và không được tạo chuỗi cha có vòng lặp               | Tạo quan hệ cha-con logic cho breadcrumb khi URL vẫn được khai báo phẳng   | `useRouteBreadcrumbs()` lần theo ID này trong `appRoutes`, đưa các route cha lên đầu chuỗi và tạo link có locale. Field này không tạo nested route, không đổi URL và không kế thừa guard                               |
| `showInBreadcrumb`   | `boolean`, tùy chọn             | Mặc định `false`; chỉ `true` mới bật breadcrumb                                           | Bật hoặc tắt toàn bộ breadcrumb của route hiện tại                         | `useRouteBreadcrumbs()` trả mảng rỗng nếu metadata của match sâu nhất không phải `true`. Field này không ảnh hưởng title, navigation hoặc quyền truy cập                                                               |
| `leftSide`           | `boolean`, tùy chọn             | Mặc định `false`; chỉ áp dụng cho `UserLayout`                                            | Bật cột bên trái của vùng nội dung public                                  | `UserLayout` đọc metadata của route hiện tại và render vùng `left` bên cạnh `main`; trên màn hình hẹp, vùng này xếp sau `main`                                                                                         |
| `rightSide`          | `boolean`, tùy chọn             | Mặc định `false`; chỉ áp dụng cho `UserLayout`                                            | Bật cột bên phải của vùng nội dung public                                  | `UserLayout` đọc metadata của route hiện tại và render vùng `right` bên cạnh `main`; trên màn hình hẹp, vùng này xếp sau `main`                                                                                        |
| `leftSideContent`    | `ReactNode`, tùy chọn           | Chỉ render khi `leftSide: true`                                                           | Nội dung của cột bên trái                                                  | Khai báo component hoặc JSX trong route config; nếu bỏ trống, cột trái vẫn được dành chỗ nhưng không có nội dung                                                                                                       |
| `rightSideContent`   | `ReactNode`, tùy chọn           | Chỉ render khi `rightSide: true`                                                          | Nội dung của cột bên phải                                                  | Khai báo component hoặc JSX trong route config; nếu bỏ trống, cột phải vẫn được dành chỗ nhưng không có nội dung                                                                                                       |
| `noPadding`          | `boolean`, tùy chọn             | Mặc định `false`; áp dụng cho `UserLayout`, `AdminLayout` và `InstructorLayout`           | Bỏ padding ngang và dọc do layout đặt cho vùng content                     | Đặt `noPadding: true` trên route cần tự kiểm soát khoảng cách nội dung. Không thay đổi padding riêng bên trong page, header hoặc footer                                                                                |

Ví dụ cho một route dùng cả hai cột phụ:

```tsx
{
  id: 'course-detail',
  path: 'courses/:courseId',
  titleKey: RouteTitleKey.CourseDetail,
  element: <CourseDetailPage />,
  leftSide: true,
  leftSideContent: <CourseNavigation />,
  rightSide: true,
  rightSideContent: <CourseSummary />,
}
```

Ví dụ trên minh họa contract; các component và title key cần được khai báo
khi tạo route thật. Nếu hai cờ là `false`, nội dung chính vẫn chiếm toàn bộ
chiều rộng như trước.

Với trang cần tự kiểm soát khoảng cách hoặc nền tràn mép, đặt `noPadding: true`
trong route config. Cờ này chỉ bỏ padding vùng content của `UserLayout`,
`AdminLayout` hoặc `InstructorLayout`, không ghi đè CSS riêng của page, header
hay footer.

Không dùng một field `icon` chung cho favicon và menu: favicon là URL asset,
còn navigation icon là React node.

### Luồng áp dụng một route config

1. `appRoutes` cung cấp khai báo gốc cho `buildConfiguredRoutes()`.
2. Route builder xác định `layout` mặc định, tạo metadata; `favicon` mặc định
   là `/favicon.png`, còn `showInBreadcrumb` mặc định là `false`.
3. Route được đưa vào nhánh layout tương ứng và được bọc guard theo
   `requireAuth`, `policy` hoặc policy mặc định của layout.
4. Khi URL match, React Router render `element`; `RootLayout` cung cấp
   `Suspense` cho page/layout lazy.
5. `RouteHead` đọc metadata của match sâu nhất để cập nhật title và favicon.
6. Layout dùng danh sách route ID để tạo menu. User, Admin và Instructor chỉ
   render breadcrumb trong `main` nếu route hiện tại bật cờ tương ứng.

### Các tổ hợp thường dùng

| Nhu cầu                                     | Cấu hình tối thiểu                                                         | Kết quả                                                |
| ------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------ |
| Trang public có header/footer               | Không truyền `layout`, `requireAuth`, `policy`                             | Dùng `UserLayout`, ai cũng truy cập được               |
| Trang user chỉ cần đăng nhập                | `requireAuth: true`                                                        | Dùng `UserLayout`; anonymous được chuyển tới login     |
| Trang user giới hạn role                    | `policy: AuthorizationPolicy.<Policy>`                                     | Dùng `UserLayout` và kiểm tra cả session lẫn role      |
| Trang public dùng Admin/Instructor layout   | `layout: AppLayout.Admin/Instructor`, `policy: AuthorizationPolicy.Public` | Ai cũng vào được shell và page, kể cả khách            |
| Trang quản trị                              | `layout: AppLayout.Admin`                                                  | Dùng `AdminLayout`; mặc định chỉ Admin hoặc Maintainer |
| Trang chỉ dành cho Admin trong khu quản trị | `layout: AppLayout.Admin`, `policy: AuthorizationPolicy.AdminOnly`         | Phải qua cả policy của Admin layout và `AdminOnly`     |
| Trang giảng viên                            | `layout: AppLayout.Instructor`                                             | Dùng `InstructorLayout`; mặc định chỉ Instructor       |
| Trang độc lập public                        | `layout: AppLayout.Standalone`                                             | Không dùng shell và không có guard mặc định            |

`Standalone` được tạo trực tiếp thành leaf route, nên `requireAuth` và `policy`
không được áp dụng cho nhóm này. Nếu một standalone page cần bảo vệ, phải cập
nhật route builder hoặc cấu trúc route một cách có chủ đích thay vì chỉ thêm
field vào config.

## Cách route builder áp dụng guard

`buildConfiguredRoutes()` nhóm route theo layout rồi áp dụng guard như sau:

| Nhóm                  | Hành vi                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| User public           | Không có guard                                                                                      |
| User có `requireAuth` | Bọc trong `RequireAuth`                                                                             |
| User có `policy`      | Bọc bằng `RequirePolicy(policy)`; guard này cũng xử lý anonymous                                    |
| Admin                 | Route thường bọc `AdminOrMaintainer`; route `Public` nằm ngoài guard nhưng vẫn dùng `AdminLayout`   |
| Instructor            | Route thường bọc `InstructorOnly`; route `Public` nằm ngoài guard nhưng vẫn dùng `InstructorLayout` |
| Standalone            | Không có guard mặc định                                                                             |

Nếu một route Admin hoặc Instructor khai báo policy hạn chế khác policy mặc
định của layout, route nhận thêm một `RequirePolicy` và phải vượt qua cả hai
guard. `Public` là ngoại lệ chủ đích: route không nằm dưới guard của layout.

Guard xử lý session theo quy tắc:

- `Public`: cho phép ngay, không chờ kiểm tra session;
- `hydrating` hoặc `refreshing`: hiển thị trạng thái kiểm tra session;
- `anonymous`: chuyển tới `/:language/login` cùng `returnUrl`;
- đã đăng nhập nhưng sai policy: render `NotFoundPage`;
- hợp lệ: render route qua `Outlet`.

Ẩn navigation không phải authorization. Backend vẫn phải enforce quyền truy
cập tương ứng.

## Khai báo page mới

Ví dụ thêm màn hình nhật ký quản trị tại `/vi/system-admin/audit-logs`.

### 1. Tạo page trong feature

```text
src/features/admin/audit-logs/
├── pages/
│   └── audit-logs.tsx
├── hooks/
└── _components/
```

Không tạo lại `src/pages`. File page phải `export default` component để tương
thích với `lazy()`.

### 2. Khai báo lazy component

Trong `src/app/router/config/route-components.ts`:

```tsx
export const AuditLogsPage = lazy(
  () => import("@/features/admin/audit-logs/pages/audit-logs"),
);
```

### 3. Khai báo title i18n

Thêm giá trị vào `RouteTitleKey` trong
`src/app/router/config/route-types.ts`, sau đó khai báo cùng key dưới `routes`
trong cả `src/shared/lib/i18n/locales/vi.json` và
`src/shared/lib/i18n/locales/en.json`.

```ts
export const RouteTitleKey = {
  // ...
  AuditLogs: "auditLogs",
} as const;
```

```json
{
  "routes": {
    "auditLogs": "Nhật ký quản trị"
  }
}
```

### 4. Thêm route config

Trong `src/app/router/route-config.tsx` (route mới không thuộc danh mục `CAT_`):

```tsx
import { SettingsIcon } from '@/shared/icons'

{
  id: 'admin-audit-logs',
  path: 'system-admin/audit-logs',
  titleKey: RouteTitleKey.AuditLogs,
  element: <AuditLogsPage />,
  layout: AppLayout.Admin,
  navigationIcon: <SettingsIcon aria-hidden focusable={false} />,
  breadcrumbParentId: 'management',
}
```

Route Admin tự kế thừa `AdminOrMaintainer`. Nếu chỉ Admin được truy cập, khai
báo thêm:

```tsx
policy: AuthorizationPolicy.AdminOnly;
```

Route User chỉ yêu cầu đăng nhập dùng:

```tsx
layout: AppLayout.User,
requireAuth: true,
```

Route User cần policy riêng dùng `policy` thay cho `requireAuth`. Route
Instructor tự kế thừa `InstructorOnly` khi dùng `AppLayout.Instructor`, trừ
khi route khai báo `policy: AuthorizationPolicy.Public`. Policy này mở trang ở
mọi môi trường, không làm API backend thành public. Route `teaching` hiện không
khai báo `Public` nên chỉ Instructor được truy cập.

### 5. Thêm vào navigation nếu cần

Với Admin, khai báo route trong `route-config.tsx`, sau đó gắn `routeId` vào
mục tương ứng trong `src/app/router/admin-navigation.tsx`. Chỉ mục có `routeId`
trỏ tới route tồn tại mới trở thành liên kết; mục còn lại vẫn disabled. Ví dụ:

```ts
{ key: "auditLogs", icon: <FileDocumentIcon aria-hidden />, routeId: "admin-audit-logs" }
```

Thêm `layouts.admin.items.auditLogs` vào cả hai file locale để có nhãn menu.
`useLayoutNavigation()` lấy path từ route config và thêm locale bằng
`buildPath()`; admin menu lấy icon và nhãn từ `admin-navigation.tsx` và i18n
layout. Route vẫn hoạt động nếu không được đưa vào menu.

### 6. Kiểm tra

```bash
npm run lint
npm run build
```

Cần kiểm tra lại grouping, guard/policy mặc định, metadata và hành vi locale.

## Title và favicon

`RouteHead` lấy metadata của route match sâu nhất và cập nhật:

- title theo mẫu `Edumy | <route title đã dịch>`;
- favicon từ `route.favicon`, nếu không có thì dùng
  `DEFAULT_ROUTE_FAVICON = '/favicon.png'`;
- title mỗi khi locale hoặc metadata route thay đổi.

`index.html` khai báo title ban đầu là `Edumy` và favicon ban đầu là
`/favicon.png`. Sau khi React render, `RouteHead` thay title bằng title tương
ứng của route.

Title key phải tồn tại ở cả hai locale. Không truyền text đã dịch trực tiếp vào
route config.

## Navigation và breadcrumb

Danh sách Admin nằm trong `src/app/router/admin-navigation.tsx` cùng các nhóm
menu có thể mở/đóng. Mục có `routeId` trỏ tới route đã đăng ký là liên kết;
mục chưa có route ở trạng thái disabled. Danh sách Instructor và User nằm trong
`src/app/router/route-config.tsx`:

```ts
INSTRUCTOR_NAVIGATION_ROUTE_IDS;
USER_NAVIGATION_ROUTE_IDS;
```

`ADMIN_NAVIGATION_GROUPS` và `ADMIN_NAVIGATION_ROUTE_IDS` được export từ
`admin-navigation.tsx`.

`AdminLayout` chỉ tạo liên kết cho những mục có route thực tế.
`useLayoutNavigation()` bỏ qua ID không tồn tại và tạo path có locale cho các
route đã đăng ký. Navbar của `UserLayout` hiện được dựng trực tiếp
để theo thiết kế Home; các link hoạt động vẫn dùng `useLocaleRouter()` để giữ
locale trong URL.

`useRouteBreadcrumbs()`:

- lấy metadata của route match sâu nhất;
- trả về mảng rỗng nếu route hiện tại không khai báo chính xác
  `showInBreadcrumb: true` (bỏ trống hoặc `false` đều ẩn);
- nếu được bật, lần theo `breadcrumbParentId` qua `appRoutes`;
- dịch title và tạo URL có locale cho từng phần tử.

`UserLayout`, `AdminLayout` và `InstructorLayout` render component
`AppBreadcrumb` từ `src/shared/components/breadcrumb` ở đầu `main`, trước
`Outlet`. Khi hook trả về mảng rỗng, vùng breadcrumb không được render; Admin
và Instructor giữ lại padding đầu nội dung như khi chưa bật breadcrumb.
`Standalone` không có layout chứa breadcrumb.

### Bật breadcrumb cho một route

Trong `src/app/router/route-config.tsx`, thêm `showInBreadcrumb: true` vào
route muốn hiển thị. Thêm `breadcrumbParentId` khi cần đường dẫn cha:

```tsx
{
  id: "course-detail",
  path: "courses/:id",
  titleKey: RouteTitleKey.CourseDetail,
  element: <CourseDetailPage />,
  showInBreadcrumb: true,
  breadcrumbParentId: "courses",
}
```

Ví dụ này sẽ hiển thị `Khóa học / Chi tiết khóa học`; nhãn lấy từ `titleKey`
trong cả hai file locale. `breadcrumbParentId` trỏ tới `id` route, không phải
URL. Nếu bỏ `breadcrumbParentId`, breadcrumb chỉ có route hiện tại. Muốn có
nhiều cấp, khai báo tiếp `breadcrumbParentId` trên từng route cha; không tạo
vòng lặp. Route cha vẫn có thể xuất hiện trong chuỗi của route con khi chính
route cha không bật `showInBreadcrumb` — cờ chỉ quyết định breadcrumb của
route đang truy cập. Link cha được tạo có prefix locale; phần tử cuối là nhãn
trang hiện tại, không phải link.

Hiện chưa route nào bật cờ hoặc khai báo quan hệ cha. Không render thêm
breadcrumb hard-code trong từng page; thay đổi nhãn qua `titleKey`/locale và
thay đổi cấu trúc qua `breadcrumbParentId` trong route config.

## Điều hướng sau login

Khi guard chuyển anonymous user tới login, `returnUrl` gồm pathname, query
string và hash hiện tại. `getSafeReturnUrl()` chỉ chấp nhận internal path bắt
đầu bằng `/`, loại protocol-relative URL (`//...`) và URL quay lại login để
tránh open redirect hoặc redirect loop.

Sau khi login:

1. Nếu `returnUrl` hợp lệ, ưu tiên URL đó.
2. Nếu không, Admin hoặc Maintainer tới `/system-admin`.
3. Instructor tới `/instructor-panel`.
4. User hoặc role không chuyên biệt tới `/`.

Các fallback path được `useLocaleRouter().buildPath()` thêm locale hiện tại
trước khi navigate.

## File liên quan

| File                                         | Trách nhiệm                                            |
| -------------------------------------------- | ------------------------------------------------------ |
| `src/app/router/index.tsx`                   | Browser router và locale route tree                    |
| `src/app/router/route-config.tsx`            | Route config, favicon mặc định và danh sách navigation |
| `src/app/router/config/route-types.ts`       | Layout, title key và contract config/metadata          |
| `src/app/router/config/route-components.ts`  | Lazy import page                                       |
| `src/app/router/config/layout-components.ts` | Lazy import layout                                     |
| `src/app/router/config/route-builder.tsx`    | Chuyển config thành route tree, layout và guard        |
| `src/app/router/config/route-guards.tsx`     | Auth/policy guard và login redirect                    |
| `src/app/router/config/route-navigation.ts`  | Menu selection và breadcrumb                           |
| `src/app/router/config/route-head.tsx`       | Document title và favicon                              |
| `src/app/router/config/locale-routing.tsx`   | Locale boundary và canonical redirect                  |
| `src/app/layouts/<layout-name>/`             | Component, style và public export của từng loại layout |
| `src/app/layouts/_components/`               | Component và style dùng chung giữa nhiều layout        |
| `src/shared/hooks/use-locale-router.ts`      | Tạo path theo locale và expose navigation helpers      |
| `src/shared/auth/authorization.ts`           | Policy mapping và landing path theo role               |
| `src/shared/icons/index.ts`                  | Public API SVG icon được sinh tự động                  |
| `src/shared/utils/safe-return-url.ts`        | Kiểm tra an toàn cho `returnUrl`                       |
| `scripts/generate-icon-exports.mjs`          | Sinh và kiểm tra named exports cho thư viện icon       |

## Checklist route mới

- Page nằm trong `src/features`, không nằm trong `src/pages`.
- Page có default export và được lazy import trong `route-components.ts`.
- `id` duy nhất; `path` là path tương đối và không chứa locale.
- Không khai báo đồng thời `index` và `path`.
- Title key có trong `RouteTitleKey`, `vi.json` và `en.json`.
- Layout, `requireAuth` và `policy` phù hợp với nhóm người dùng.
- Route ID được thêm vào navigation nếu cần hiển thị trong menu.
- Navigation icon được import từ `@/shared/icons` và đánh dấu decorative.
- Breadcrumb chỉ hiển thị khi route khai báo `showInBreadcrumb: true`.
- `breadcrumbParentId` trỏ tới route ID tồn tại nếu được khai báo.
- Không hardcode localized URL, translated title hoặc role string trong page.
- `npm run icons:check`, `npm run lint` và `npm run build` đều pass.
