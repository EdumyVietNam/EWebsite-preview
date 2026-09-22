# Getting started

## Yêu cầu môi trường

- Node.js phiên bản hỗ trợ Vite 8. Nên dùng phiên bản LTS mới nhất được team
  thống nhất.
- npm và quyền truy cập package registry.
- Backend hoặc gateway có thể truy cập qua HTTPS.
- Trình duyệt hiện đại hỗ trợ ES2023, `AbortController` và `localStorage`.

Kiểm tra môi trường:

```bash
node --version
npm --version
```

## Cài đặt lần đầu

Từ thư mục frontend:

```bash
npm install
cp .env.example .env
npm run dev
```

Mặc định Vite phục vụ tại `http://localhost:5173`. Nếu cổng bị chiếm, Vite sẽ
chọn cổng khác và in địa chỉ chính xác trong terminal.

Không commit `.env` chứa giá trị riêng của máy hoặc bí mật. Biến `VITE_*` được
bundle vào JavaScript phía trình duyệt nên luôn được xem là public.

## Các lệnh chính

| Lệnh              | Mục đích                                          | Khi chạy                         |
| ----------------- | ------------------------------------------------- | -------------------------------- |
| `npm run dev`     | Dev server và HMR                                 | Trong lúc phát triển             |
| `npm run lint`    | ESLint toàn repository                            | Trước commit/PR                  |
| `npm run build`   | TypeScript project build và Vite production build | Bắt buộc trước merge             |
| `npm run preview` | Phục vụ thư mục build ở local                     | Kiểm tra artifact gần production |

Quy trình xác nhận tối thiểu:

```bash
npm run lint
npm run build
```

## Cấu hình API

File `.env.example` khai báo bốn gateway:

```dotenv
VITE_AUTH_API_BASE_URL=https://production.nhathungdev.site/authen-module
VITE_PAYMENT_API_BASE_URL=https://production.nhathungdev.site/payment-module
VITE_SYSTEM_API_BASE_URL=https://production.nhathungdev.site/system-module
VITE_COURSE_API_BASE_URL=https://production.nhathungdev.site/course-module
```

`src/shared/config/index.ts` loại bỏ dấu `/` cuối URL và fallback về các URL
production trên nếu biến môi trường rỗng. Timeout chung hiện là 30 giây.

Khi chạy backend local, chỉ đổi `.env`:

```dotenv
VITE_AUTH_API_BASE_URL=https://localhost:7101/authen-module
VITE_PAYMENT_API_BASE_URL=https://localhost:7102/payment-module
VITE_SYSTEM_API_BASE_URL=https://localhost:7103/system-module
VITE_COURSE_API_BASE_URL=https://localhost:7104/course-module
```

Không thêm `/api/v2` vào base URL; mỗi API file đã chứa route controller bắt đầu
bằng `/api/v2/...`.

## Entry point và provider order

Luồng khởi động:

```text
src/main.tsx
  -> src/app/App.tsx
    -> QueryProvider
      -> ThemeProvider
        -> AuthSessionProvider
          -> AppRouter
```

Thứ tự này quan trọng:

- Query client phải tồn tại trước khi auth failure phát event xóa cache.
- Theme provider bao toàn bộ UI.
- Auth session được hydrate/refresh trước khi render router để tránh flash trang
  protected.
- `StrictMode` có thể chạy effect hai lần ở development; `ensureAuthSession()`
  đã có single-flight để không refresh trùng.

## Kiểm tra nhanh sau khi setup

1. Mở `/`; trang home phải render.
2. Mở `/login`; form đăng nhập phải render.
3. Mở DevTools > Application > Local Storage; key `edumy-auth` chỉ xuất hiện sau
   khi token được lưu.
4. Gọi một query public; nếu đã login, request vẫn có Bearer token.
5. Tắt backend rồi gọi API; UI phải nhận `ApiError` loại `network` hoặc `timeout`.

## Chứng chỉ HTTPS local

Nếu backend .NET dùng development certificate, trình duyệt phải tin cậy chứng
chỉ đó trước khi frontend gọi được API. Lỗi certificate thường biểu hiện như lỗi
network và JavaScript không đọc được response. Không tắt kiểm tra TLS trong code
frontend.

## IDE và import

Alias `@` trỏ đến `src` trong cả `vite.config.ts` và `tsconfig.app.json`:

```ts
import { courseQueryOptions } from "@/entities/queries/course-module/course.query";
import { useAuthStore } from "@/shared/stores/auth";
```

Không tạo deep relative import như `../../../shared/api`. Nếu editor chưa hiểu
alias, chọn TypeScript version từ workspace rồi reload TypeScript server.

## Definition of done cho setup

- Dependencies cài thành công.
- `.env` trỏ đúng môi trường.
- Dev server chạy và điều hướng được `/`, `/login`.
- `lint` và `build` đều pass.
- Không có token, password hay secret được commit.
