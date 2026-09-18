# Security

## Security boundaries

Frontend là môi trường không tin cậy. Người dùng kiểm soát browser, storage,
network client và có thể sửa bundle/runtime state. Do đó:

- route guard/hidden button chỉ là UX;
- backend phải authenticate và authorize mọi protected endpoint;
- TypeScript types không validate dữ liệu runtime hoặc che dữ liệu đã được gửi;
- frontend không bao giờ chứa secret thật.

## Token storage

Hiện access/refresh token được persist trong localStorage qua Zustand. Lợi ích là
khôi phục phiên đơn giản; rủi ro chính là XSS có thể đọc token.

Biện pháp bắt buộc:

- không dùng `dangerouslySetInnerHTML` với dữ liệu không sanitize;
- không inject user content vào script/style/URL nguy hiểm;
- audit dependency và third-party scripts;
- cấu hình CSP chặt ở hosting layer;
- không log token, Authorization header hoặc auth storage;
- token lifetime/revocation/rotation phải được backend quản lý;
- logout/mất phiên xóa token và query cache.

Nếu chuyển refresh token sang Secure HttpOnly SameSite cookie, cần thiết kế lại
client/backend đồng bộ: `withCredentials`, CORS credentials, CSRF và refresh
contract. Không thay đổi riêng frontend.

## Authorization

- JWT decode không xác minh chữ ký trong browser; chỉ dùng claims cho UI.
- Không tin `roles` trong Zustand để cấp quyền backend.
- Backend policy phải khớp hoặc chặt hơn frontend policy.
- Sai role hiện render not-found để giảm route disclosure.
- Role claim string `AuthRole` khác enum số `SystemRole`.

## Redirect safety

Login dùng `getSafeReturnUrl` để chặn:

- absolute external URL;
- protocol-relative URL bắt đầu `//`;
- redirect loop về `/login`;
- null/empty input.

Mọi flow OAuth/payment callback mới phải validate destination tương tự và dùng
state/nonce theo backend contract.

## API transport

- Production dùng HTTPS; không chấp nhận mixed content.
- Dynamic path dùng `buildEndpoint` để encode giá trị.
- Axios timeout là 30 giây.
- Bearer token chỉ gửi tới bốn base URL cấu hình. Review kỹ trước khi thêm client
  cho third-party domain.
- Không forward token tới URL do user nhập.
- `skipTokenRefresh` phải giữ trên refresh/auth lifecycle để ngăn infinite loop.

## Input và output

- Zod/client validation phục vụ UX, backend vẫn validate tất cả input.
- Escape/render text bằng React mặc định; sanitize rich HTML theo allowlist trước
  khi render.
- Validate file MIME, extension, size ở client và backend; backend phải scan và
  không tin filename.
- Download filename không lấy trực tiếp từ untrusted input mà không sanitize.
- External links dùng protocol allowlist; thêm `rel="noopener noreferrer"` khi
  mở tab mới.

## Sensitive backend contract finding

`AuthenticationModule/UserController.Pagingnation` hiện trả
`ApplicationUser` trực tiếp, có thể chứa `passwordHash`, `securityStamp` và
`concurrencyStamp`. Frontend type mirror wire contract để audit chính xác nhưng
không làm dữ liệu an toàn hơn.

Không dùng endpoint này trên production UI cho đến khi backend trả safe user DTO
chỉ gồm field cần thiết. Đây là backend remediation, không giải quyết bằng cách
ẩn field trong frontend interface.

## Error và logging

- Hiển thị message phù hợp nhưng không expose stack trace/internal exception.
- Giữ request/correlation ID cho support.
- Scrub password, tokens, reset links, document URLs nhạy cảm và PII.
- Login/forgot password không nên xác nhận tài khoản có tồn tại nếu backend dùng
  response chống enumeration.
- Rate limiting là trách nhiệm backend; UI debounce không phải security control.

## Dependency security

Trong mỗi dependency update:

1. Review lockfile và package provenance.
2. Chạy audit phù hợp với policy team.
3. Đọc breaking/security notes từ nguồn chính thức.
4. Chạy lint và build.
5. Không auto-fix major version nếu chưa review.

Tại thời điểm audit trước, npm đã báo 2 vulnerability (1 moderate, 1 high) và
chưa có thay đổi remediation trong code được mô tả ở đây. Team cần chạy lại
`npm audit` trong môi trường có network để có dữ liệu hiện hành và xử lý theo
mức ảnh hưởng thực tế.

## Security checklist cho feature/PR

- Endpoint backend đã auth/policy đúng.
- Không có secret/token/PII trong source, log, URL hoặc fixture.
- Input/output rich content được xử lý an toàn.
- Redirect và external URL được allowlist/validate.
- Upload/download có validation và safe filename.
- Query cache được clear khi logout/mất phiên.
- Không render field nhạy cảm từ entity response.
- Dependency mới thực sự cần thiết và đã review.
- Các case anonymous/wrong-role/tampered token đã được kiểm tra.

## Báo cáo sự cố

Nếu phát hiện token/secret bị commit hoặc lộ:

1. Không chỉ xóa khỏi commit mới.
2. Revoke/rotate credential ngay ở hệ thống sở hữu.
3. Giới hạn chia sẻ log/screenshot chứa secret.
4. Thông báo maintainer theo quy trình incident của team.
5. Sau containment mới dọn history và bổ sung prevention.
