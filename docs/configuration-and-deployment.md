# Configuration và deployment

## Biến môi trường

| Biến | Mặc định |
| --- | --- |
| `VITE_AUTH_API_BASE_URL` | `/authen-module` |
| `VITE_PAYMENT_API_BASE_URL` | `https://production.nhathungdev.site/payment-module` |
| `VITE_SYSTEM_API_BASE_URL` | `https://production.nhathungdev.site/system-module` |
| `VITE_COURSE_API_BASE_URL` | `https://production.nhathungdev.site/course-module` |
| `VITE_GOOGLE_REDIRECT_URI` | `<origin hiện tại>/auth/callback` |
| `AUTH_PROXY_TARGET` | `https://production.nhathungdev.site` (chỉ Vite dev server) |

`appConfig` trim whitespace và trailing slash. Endpoint file nối thêm
`/api/v2/<Controller>`.

## Quy tắc Vite env

- Chỉ biến bắt đầu `VITE_` được expose vào client bundle.
- Mọi `VITE_*` là public; không đặt database password, private API key, client
  secret hoặc signing key.
- Vite đọc env lúc build. Đổi env sau khi build không đổi artifact trừ khi hạ
  tầng có runtime config riêng (hiện dự án chưa có).
- Restart dev server sau khi sửa `.env`.

## Google OAuth

Frontend dùng callback không có tiền tố ngôn ngữ: `/auth/callback`. Redirect URI
gửi lúc lấy authorization URL và lúc đổi authorization code phải giống nhau tuyệt
đối.

Production:

```dotenv
VITE_AUTH_API_BASE_URL=/authen-module
VITE_GOOGLE_REDIRECT_URI=https://production.nhathungdev.site/auth/callback
```

Local development:

```dotenv
VITE_AUTH_API_BASE_URL=/authen-module
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173/auth/callback
AUTH_PROXY_TARGET=https://production.nhathungdev.site
```

Vite proxy request `/authen-module` tới `AUTH_PROXY_TARGET`, tránh CORS khi frontend
chạy local. Google Console phải khai báo thêm chính xác:

- Authorized JavaScript origin: `http://localhost:5173`
- Authorized redirect URI: `http://localhost:5173/auth/callback`

Production giữ các giá trị `https://production.nhathungdev.site` và
`https://production.nhathungdev.site/auth/callback`. Không đưa Google client secret
vào frontend env.

## Files theo môi trường

Có thể dùng convention Vite:

```text
.env.example
.env.local
.env.development
.env.production
```

Chỉ commit template/value public đã được team phê duyệt. Secret đi qua CI/CD
secret manager, dù frontend này không nên có secret client-side.

## Build production

```bash
npm ci
npm run lint
npm run build
```

Artifact nằm trong `dist/`. Dùng `npm ci` ở CI để bám lockfile. Không deploy nếu
TypeScript, lint hoặc build fail.

Kiểm tra gần production:

```bash
npm run preview
```

Preview chỉ để verification local, không phải production web server.

## Hosting SPA

Server/CDN phải:

- phục vụ static files trong `dist/`;
- fallback unknown browser routes về `index.html` để React Router xử lý;
- không fallback asset/API request thành HTML;
- dùng HTTPS;
- cache hashed assets lâu dài, nhưng `index.html` với policy ngắn/no-cache để
  tránh trỏ tới chunk cũ;
- trả đúng MIME types.

Nếu reload `/manage/courses` trả 404 từ web server, thiếu SPA fallback chứ không
phải lỗi router React.

## CORS và gateway

Frontend dùng `withCredentials: false`; authentication hiện dựa Bearer token,
không gửi cookie cross-origin. Backend/gateway cần cho phép:

- frontend origin chính xác;
- methods `GET, POST, PUT, DELETE` và `OPTIONS` theo endpoints;
- headers `Authorization`, `Content-Type`, các header upload cần thiết;
- expose `x-request-id`/`x-correlation-id` nếu frontend cần đọc chúng.

Không dùng wildcard origin tùy tiện ở production. Nếu chuyển sang HttpOnly cookie,
phải thiết kế lại `withCredentials`, CORS credentials và CSRF protection.

## Reverse proxy paths

Base URL hiện bao gồm module segment. Ví dụ request course detail:

```text
https://production.nhathungdev.site/course-module/api/v2/Course/10
```

Gateway phải preserve/rewrite prefix đúng với backend setup. Lỗi thường gặp là
lặp `/course-module/course-module` hoặc thêm `/api/v2` hai lần.

## Release checklist

- Lockfile được cập nhật và review.
- `npm ci`, lint và build pass trong clean environment.
- Bốn base URLs trỏ đúng environment và HTTPS.
- CORS/preflight hoạt động với Authorization và upload.
- SPA fallback hoạt động trên deep link.
- Login mật khẩu/Google, refresh, logout và protected route đã được kiểm tra nhanh.
- Upload/download, payment polling và chat pagination được kiểm tra nếu release
  chạm vào chúng.
- Source maps/logging policy phù hợp; không lộ secret/PII.
- Security headers và CSP được cấu hình ở hosting layer.
- Rollback artifact/version đã xác định.

## Kiểm tra nhanh sau deploy

1. Mở `/` và hard reload.
2. Mở `/login`, thử thông tin sai và đúng bằng tài khoản dùng để kiểm tra.
3. Thử Google login, hủy consent và hard reload `/auth/callback`.
4. Reload khi đã login để kiểm tra hydration.
5. Chờ/giả lập token expiry để kiểm tra refresh.
6. Mở một deep link protected trực tiếp.
7. Thử user sai role.
8. Gọi mỗi module ít nhất một endpoint.
9. Kiểm tra browser console/network không có mixed content, CORS hoặc HTML trả
   nhầm cho API.

## Rollback

Frontend artifact nên immutable và versioned. Rollback bằng cách trỏ hosting về
artifact trước, không rebuild source cũ với env hiện tại. Nếu backend contract có
breaking change, lên kế hoạch backward-compatible window hoặc rollout phối hợp.
