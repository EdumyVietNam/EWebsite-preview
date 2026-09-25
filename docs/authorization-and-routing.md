# Authorization và routing

## Authentication khác authorization

- Authentication: người dùng có phiên hợp lệ hay không.
- Authorization: role/policy của phiên có cho phép một route/action hay không.

Frontend guard chỉ bảo vệ trải nghiệm người dùng. Người dùng có thể sửa
JavaScript, localStorage hoặc gọi API trực tiếp, vì vậy backend `[Authorize]` và
policy backend luôn là lớp bảo vệ thật.

## JWT claims được hỗ trợ

`decodeAccessToken()` yêu cầu:

- `sub`: user ID;
- `exp`: Unix timestamp tính bằng giây.

Role có thể đến từ một hoặc nhiều claim:

- `role`;
- `roles`;
- `http://schemas.microsoft.com/ws/2008/06/identity/claims/role`.

Mỗi role claim có thể là string hoặc array. Chỉ bốn role đã biết được giữ lại:
`Admin`, `Maintainer`, `Instructor`, `User`. Role lạ bị bỏ qua.

## Role và policy hiện tại

```ts
AuthRole.Admin;
AuthRole.Maintainer;
AuthRole.Instructor;
AuthRole.User;
```

| Policy              | Role được phép    |
| ------------------- | ----------------- |
| `AdminOnly`         | Admin             |
| `AdminOrMaintainer` | Admin, Maintainer |
| `InstructorOnly`    | Instructor        |
| `AdminOrInstructor` | Admin, Instructor |

Policy map nằm ở `AUTHORIZATION_POLICY_ROLES`. Không duplicate danh sách role
trong page/menu; dùng cùng policy để tránh route cho phép nhưng UI lại ẩn hoặc
ngược lại.

## Route decision

`getRouteAccessDecision(status, roles, policy?)` trả:

| Điều kiện                      | Kết quả     |
| ------------------------------ | ----------- |
| `hydrating` hoặc `refreshing`  | `loading`   |
| `anonymous`                    | `login`     |
| authenticated nhưng sai policy | `not-found` |
| hợp lệ                         | `allow`     |

Sai quyền trả 404 thay vì 403 page để không làm lộ sự tồn tại của route quản
trị. Nếu sản phẩm muốn trang “không có quyền”, thay đổi phải được thống nhất và
test lại.

## Guard có sẵn

### RequireAuth

Yêu cầu phiên authenticated, không yêu cầu role cụ thể:

```tsx
{
  element: <RequireAuth />,
  children: [
    { path: 'account', element: <AccountPage /> },
  ],
}
```

### RequirePolicy

Yêu cầu phiên và policy:

```tsx
{
  element: (
    <RequirePolicy policy={AuthorizationPolicy.AdminOrInstructor} />
  ),
  children: [
    { path: 'manage/courses', element: <CourseManagementPage /> },
  ],
}
```

`RequirePolicy` đã tự xử lý anonymous nên không bắt buộc lồng trong
`RequireAuth`. Có thể group theo mức quyền để router dễ đọc:

```tsx
const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "login", element: <LoginPage /> },
      {
        element: <RequireAuth />,
        children: [{ path: "account", element: <AccountPage /> }],
      },
      {
        element: <RequirePolicy policy={AuthorizationPolicy.AdminOnly} />,
        children: [{ path: "admin/users", element: <UserAdminPage /> }],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
```

Mọi page nên lazy import để giữ code splitting.

## Redirect login và return URL

Anonymous user truy cập protected route được chuyển tới:

```text
/login?returnUrl=<pathname+search+hash>
```

Sau login, `getSafeReturnUrl()` chỉ cho internal path hợp lệ. Không tự dùng
`searchParams.get('returnUrl')` làm destination vì có thể tạo open redirect.

## Kiểm tra quyền trong component

```tsx
import { AuthorizationPolicy, AuthRole } from "@/shared/auth/types";
import { useAuthorization } from "@/shared/hooks/use-authorization";

const Actions = () => {
  const { isAuthenticated, hasRole, canAccessPolicy } = useAuthorization();

  return (
    <>
      {isAuthenticated && <AccountLink />}
      {hasRole(AuthRole.Instructor) && <CreateLessonButton />}
      {canAccessPolicy(AuthorizationPolicy.AdminOrMaintainer) && (
        <CatalogAdminButton />
      )}
    </>
  );
};
```

Ẩn button không thay thế guard và backend check. Mutation vẫn có thể bị gọi từ
DevTools hoặc code khác.

## Thêm role mới

1. Xác nhận exact string backend đưa vào JWT.
2. Thêm vào `AuthRole`.
3. Cập nhật policy map hoặc tạo policy mới.
4. Cập nhật route/menu/action consumers.
5. Kiểm tra JWT string, array và full ASP.NET claim nếu backend dùng.
6. Kiểm tra các nhánh authorization decision.
7. Xác nhận backend policy tương ứng đã enforce.
8. Cập nhật docs/security.

Không tự map enum số `SystemRole` sang claim nếu backend chưa bảo đảm mapping.

## Thêm policy mới

```ts
export const AuthorizationPolicy = {
  // existing policies
  CourseOperations: "CourseOperations",
} as const;

export const AUTHORIZATION_POLICY_ROLES = {
  // existing mappings
  [AuthorizationPolicy.CourseOperations]: [
    AuthRole.Admin,
    AuthRole.Maintainer,
    AuthRole.Instructor,
  ],
};
```

Ưu tiên tên policy theo capability/business rule. Nếu logic không thể biểu diễn
bằng “any of roles”, mở rộng authorization model có chủ đích (claims/permissions)
thay vì chèn condition riêng vào component.

## Route hiện tại

| Path                          | Page                   | Guard                           |
| ----------------------------- | ---------------------- | ------------------------------- |
| `/:language/`                 | Home trong User layout | Public                          |
| `/:language/login`            | Login standalone       | Public; ưu tiên safe return URL |
| `/:language/system-admin`     | Admin dashboard        | `AdminOrMaintainer`             |
| `/:language/instructor-panel` | Instructor dashboard   | `InstructorOnly`                |
| `/:language/instructor-panel/revenue` | Instructor revenue analytics | `InstructorOnly` |
| `*`                           | Not Found              | Public fallback                 |

Route nghiệp vụ được khai báo trong `appRoutes` và được builder tự nhóm theo
layout/policy. Không thêm trực tiếp vào `createBrowserRouter`. Xem
[Layout và route config](./layouts-and-route-config.md).

## Ma trận kiểm tra protected route

| Session              | Role     | Expected                     |
| -------------------- | -------- | ---------------------------- |
| hydrating/refreshing | bất kỳ   | loading                      |
| anonymous            | không có | redirect login với returnUrl |
| authenticated        | allowed  | render outlet                |
| authenticated        | denied   | render not-found             |
| authenticated        | role lạ  | denied                       |

Kiểm tra cả query string/hash trong return URL và malicious values `//host`,
`https://host`, `/login`.

## Checklist

- Route public/protected được phân loại rõ.
- Dùng policy chung, không hardcode role string.
- UI action và route dùng cùng policy.
- Backend endpoint enforce tương đương hoặc chặt hơn.
- Return URL qua safe validation.
- Loading không flash protected content.
- Các nhánh anonymous/allowed/denied đã được kiểm tra.
