# Authentication

## Phạm vi

Authentication xác định phiên đăng nhập và quản lý token. Authorization xác định
người đã đăng nhập có quyền gì; xem [Authorization và routing](./authorization-and-routing.md).

## Thành phần

| Thành phần | Trách nhiệm |
| --- | --- |
| `authApi` | HTTP register/login/profile/password/refresh/logout |
| `authMutationOptions` | React Query mutation metadata |
| `useAuthStore` | Token, decoded claims/roles và session state |
| `AuthSessionProvider` | Chặn render trong lúc hydrate/restore |
| `auth-session.ts` | Bootstrap và refresh phiên lúc khởi động |
| Axios interceptors | Gắn token, refresh 401, retry, clear session |
| Login page | Validate, gọi login, lưu token, safe redirect |

## Session state machine

```text
hydrating
  -> authenticated  (access token hợp lệ)
  -> refreshing     (access hết hạn/malformed, có refresh token)
       -> authenticated (refresh thành công)
       -> anonymous     (refresh thất bại)
  -> anonymous      (không có token có thể dùng)
```

`isAccessTokenFresh` trừ clock skew 30 giây để không coi token sắp hết hạn là
còn an toàn.

## Storage

Zustand persist dùng localStorage key `edumy-auth` và chỉ lưu:

```ts
{
  accessToken: string | null
  refreshToken: string | null
}
```

Claims, roles và session status không persist; chúng được derive lại để tránh
stale state. Token malformed hoặc thiếu `sub`/`exp` làm store chuyển anonymous.

Lưu ý bảo mật: localStorage chống mất phiên khi reload nhưng token có thể bị đọc
nếu ứng dụng có XSS. Không lưu dữ liệu nhạy cảm khác cạnh token; xem
[Security](./security.md).

## Login flow

```tsx
const loginMutation = useMutation(authMutationOptions.login())
const setTokens = useAuthStore((state) => state.setTokens)

const response = await loginMutation.mutateAsync({ email, password })
if (!response.accessToken) throw new Error('Missing access token')

setTokens({
  accessToken: response.accessToken,
  refreshToken: response.refreshToken,
})
```

Login page dùng React Hook Form + Zod, hiển thị backend error qua `getApiError`,
sau đó navigate bằng replace.

`returnUrl` chỉ được chấp nhận nếu:

- bắt đầu bằng đúng một `/`;
- không phải protocol-relative `//...`;
- không quay lại `/login`.

Các trường hợp khác fallback `/` để ngăn open redirect và redirect loop.

## Startup restoration

Sau Zustand hydration, `AuthSessionProvider` gọi `ensureAuthSession()`:

1. Decode access token.
2. Nếu token còn hạn hơn 30 giây, derive claims/roles và authenticate.
3. Nếu không còn access token hợp lệ nhưng có refresh token, đặt `refreshing` và
   gọi refresh endpoint.
4. Lưu token mới hoặc clear session khi lỗi.

`ensureAuthSession` giữ module-level promise để React StrictMode không gửi hai
refresh request đồng thời.

## Runtime 401 refresh

Axios xử lý riêng với bootstrap nhưng cùng kết quả store:

- Tất cả request đồng thời dùng một refresh promise.
- Request retry đúng một lần bằng `hasRetried`.
- Refresh endpoint dùng Axios client riêng để không tự đi vào interceptor loop.
- Cặp token chỉ được lưu nếu refresh token trong store vẫn là token đã gửi; điều
  này ngăn một response cũ ghi đè phiên mới.
- Refresh thất bại xóa token và query cache.

`skipTokenRefresh` là bắt buộc trên auth lifecycle request. Không xóa hoặc đổi
thành logic “thử refresh mọi 401”, vì refresh endpoint 401 sẽ tạo vòng lặp.

## Logout flow khuyến nghị

```tsx
const queryClient = useQueryClient()
const logoutMutation = useMutation(authMutationOptions.logout(queryClient))
const userId = useAuthStore((state) => state.claims?.userId)
const clearTokens = useAuthStore((state) => state.clearTokens)

const handleLogout = async () => {
  try {
    if (userId) await logoutMutation.mutateAsync(userId)
  } finally {
    clearTokens()
    queryClient.clear()
    navigate('/login', { replace: true })
  }
}
```

Backend failure không nên giữ người dùng mắc kẹt trong phiên local. Nếu backend
có yêu cầu audit/revocation nghiêm ngặt, log failure qua observability nhưng vẫn
clear client state.

## Forgot/reset/activation

Các action này:

- không yêu cầu phiên hiện tại;
- dùng `skipTokenRefresh` và `skipAuthFailureHandling`;
- UI không được tiết lộ email có tồn tại nếu backend cố tình trả thông điệp
  chung;
- reset/activation token lấy từ link phải được xem là secret, không log và không
  lưu lâu dài.

Luồng quên mật khẩu hiện tại:

1. Từ `/login`, mở `/forgot-password`; FE gửi `{ email }` tới
   `POST /authen-module/api/v2/Auth/ForgotPassword`.
2. API trả `204 No Content` cho email tồn tại hoặc không tồn tại. FE luôn chuyển
   tới `/reset-email` với thông điệp chung để tránh dò tài khoản.
3. BE gửi link `https://production.nhathungdev.site/reset-password?token=<token>`;
   `FrontendSettings__ResetPasswordBaseUrl` do env trên server cấu hình.
   Route FE tự thêm tiền tố ngôn ngữ và giữ query token.
4. Trang `/reset-password` đọc token, loại khỏi URL, giữ trong bộ nhớ và gửi
   `{ token, newPassword }` tới `POST /authen-module/api/v2/Auth/ResetPassword`.
   Thành công `204` sẽ xóa phiên/cache cục bộ, chuyển `/reset-success` và yêu cầu
   đăng nhập lại. Token thiếu, sai hoặc hết hạn có liên kết yêu cầu email mới.

BE xác thực chữ ký, issuer, audience, hạn dùng, purpose và SecurityStamp của
reset JWT. Token hết hạn theo `Security.PasswordResetExpiryMinutes` (mặc định 15
phút). Sau khi đặt lại mật khẩu, BE vô hiệu hóa refresh token của tài khoản.
Các link reset được tạo trước phiên bản BE có claim `purpose=password_reset`
sẽ không còn hợp lệ; người dùng cần yêu cầu link mới.

## Google login

Frontend dùng Authorization Code flow qua hai endpoint:

1. `GET /api/v2/Google/GetGoogleAuthUrl?redirectUri=...` để lấy URL Google.
2. FE tạo `state`, lưu transaction tối đa 10 phút trong `sessionStorage`, gắn
   `state` vào authorization URL và chuyển trình duyệt sang Google.
3. Google trả về route không localize `/auth/callback`.
4. Callback kiểm tra `state`, rồi gọi `POST /api/v2/Google/web/Login` với
   `{ code, redirectUri }`.
5. FE stage token, gọi `GET /system-module/api/v2/Profile`, hoàn tất Zustand session và điều hướng
   theo safe `returnUrl` hoặc role mặc định.

Callback xóa query chứa authorization code khỏi address bar ngay khi đọc. Các
request Google thuộc auth lifecycle nên không tự refresh hoặc clear phiên do
401. Redirect URI phải khớp tuyệt đối với Google Console và giữa hai request.

## Hiển thị UI theo status

- `hydrating`/`refreshing`: hiển thị full-page session loader.
- `anonymous`: public UI hoặc redirect login ở guard.
- `authenticated`: render protected content.

Không dùng `Boolean(accessToken)` làm điều kiện duy nhất vì token có thể malformed
hoặc đang được refresh.

## Các trường hợp phải kiểm tra

- Không có token sau hydration.
- Access token hợp lệ.
- Access token hết hạn + refresh thành công.
- Access token malformed + refresh thành công/thất bại.
- Nhiều 401 đồng thời chỉ refresh một lần.
- Request retry vẫn 401 thì clear session.
- Login 401 không refresh và không xóa phiên đang có.
- Safe/unsafe `returnUrl`.
- Logout luôn clear token và cache.

## Checklist thay đổi auth

- Không tạo refresh recursion.
- Không persist claims/roles tách khỏi token.
- Không log token.
- Không dùng raw decoded claims làm backend authorization.
- Token mới cập nhật atomically qua `setTokens`.
- Query cache được clear khi mất phiên/logout.
- Interceptor, bootstrap, JWT và redirect đã được kiểm tra lại.
