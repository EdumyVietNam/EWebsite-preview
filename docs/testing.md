# Testing

## Công cụ và lệnh

Dự án dùng Vitest. Chạy toàn bộ test:

```bash
npm test
```

Quality gate đầy đủ:

```bash
npm run lint
npm test
npm run build
```

`npm run build` vừa kiểm tra TypeScript qua `tsc -b` vừa tạo Vite artifact.

## Test suite hiện tại

| Khu vực | Mục tiêu |
| --- | --- |
| Axios interceptors | Gắn token, skip flags, refresh/retry, clear session |
| JWT | Decode supported claim shapes và expiry |
| Authorization | Role/policy và route decisions |
| Auth session provider | Hydration/restore/refresh/StrictMode behavior |
| Login utils | Safe return URL và open redirect cases |
| Query behavior | Key, polling, invalidation và special behavior |
| Query coverage | 31 controllers, 169 methods, đúng một options mapping |

## Đặt file test

Co-locate unit test gần module:

```text
src/shared/auth/__tests__/jwt.test.ts
src/entities/queries/__tests__/query-behavior.test.ts
src/pages/login/login.utils.test.ts
```

Tên test `.test.ts` hoặc `.test.tsx`. Pure function dùng `.ts`; component/provider
dùng `.tsx`.

## Test pure logic

Ưu tiên tách logic có nhiều edge case thành pure function:

```ts
describe('getSafeReturnUrl', () => {
  it('accepts an internal route', () => {
    expect(getSafeReturnUrl('/courses?page=2')).toBe('/courses?page=2')
  })

  it('rejects a protocol-relative URL', () => {
    expect(getSafeReturnUrl('//evil.example')).toBe('/')
  })
})
```

Các candidate tốt: DTO mapping, date calculation, permission decision, terminal
polling state và key normalization.

## Test API/interceptor

Dùng custom Axios adapter/mock để không gọi network thật. Case bắt buộc:

- không token -> không Authorization header;
- có token -> Bearer header;
- auth lifecycle 401 -> không refresh/clear;
- protected 401 -> refresh + retry một lần;
- retry vẫn 401 -> clear session;
- nhiều concurrent 401 -> một refresh promise;
- token đã đổi trong store -> retry bằng token mới, không refresh thừa.

Luôn reset Zustand token và mocks trong `afterEach` để test độc lập.

## Test query options

Kiểm tra object do factory tạo:

- `queryKey` đúng;
- `enabled` đúng với ID/code invalid;
- query function forward AbortSignal;
- polling dừng ở terminal status;
- mutation `onSuccess` invalidate/remove đúng keys;
- cross-module invalidation khi cần.

Coverage test chỉ phát hiện API method chưa có factory, không chứng minh key hoặc
invalidation đúng. Behavior test vẫn cần cho logic đặc biệt.

## Test auth session

Mock refresh function inject vào `initializeAuthSession`/`ensureAuthSession` để
không phụ thuộc network. Dùng JWT test helper với `sub`, `exp`, roles tùy case.
Xác nhận cả store state cuối và số lần gọi refresh.

## Test component/page

Khi bổ sung testing library, test theo hành vi người dùng:

- render loading/error/data;
- nhập form và thấy validation;
- submit disabled khi pending;
- navigate đúng sau success;
- route anonymous/denied/allowed.

Hiện package chưa khai báo React Testing Library/jsdom. Không viết test phụ
thuộc chúng cho đến khi dependency và test environment được cấu hình trong một
thay đổi riêng.

## Không gọi production backend trong test

Unit/integration frontend test phải deterministic. Không dùng base URL mặc định
để gọi production. Contract/end-to-end test cần suite và environment tách biệt,
credentials quản lý qua CI secret, tuyệt đối không commit.

## Khi thêm endpoint

1. Thêm API method.
2. Thêm options method cùng tên.
3. Nếu controller mới, thêm tuple vào `query-coverage.test.ts`.
4. Cập nhật expected controller/endpoint count.
5. Thêm behavior test nếu có polling, infinite query, upload/download hoặc
   invalidation đặc biệt.
6. Chạy quality gate.

## Test data

- Dùng ID/email/token giả.
- JWT test có thể encode payload giả; không dùng token production.
- Factory nên tạo default hợp lệ và override field cần test.
- Test null, empty, boundary và malformed input; không chỉ happy path.

## Checklist test cho feature

- Happy path.
- Validation/backend failure.
- Loading/pending và double action.
- Empty/null response.
- Cancellation/unmount nếu liên quan.
- Authentication/authorization states.
- Cache invalidation hoặc polling terminal state.
- Không có network/clock dependency không kiểm soát.

