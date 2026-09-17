# Architecture decisions

## Mục đích

Tài liệu này ghi các quyết định kỹ thuật có ảnh hưởng rộng để developer không vô
tình tạo một cơ chế song song. Đây là decision log gọn, không thay thế source
code hoặc tài liệu sử dụng chi tiết.

## Dùng Feature-Sliced Design

**Trạng thái:** accepted.

Dependency direction là:

```text
app -> features -> widgets -> entities -> shared
```

Lý do: use case và infrastructure có boundary rõ, backend contracts dùng lại mà
không phụ thuộc UI. Hệ quả: shared không được navigate/toast/import feature;
cross-feature orchestration đặt ở feature page/widget. Dự án không có layer
`src/pages`; page route-level nằm trong feature tương ứng.

## Bốn Axios clients, một interceptor policy

**Trạng thái:** accepted.

Mỗi gateway module có base URL/client riêng nhưng cùng timeout, headers và
interceptors. Lý do: module routing rõ, env độc lập và auth behavior nhất quán.

Không tạo Axios instance trong feature. Nếu module thứ năm xuất hiện, thêm vào
`appConfig`, tạo client bằng cùng factory và mở rộng query key namespace.

## Token có thì gắn, không có thì bỏ qua

**Trạng thái:** accepted.

Không có `skipAuth`. Public first-party endpoint có thể nhận Bearer token nếu
phiên tồn tại. Điều này làm call site đơn giản và tránh phân loại public/protected
sai ở frontend.

`skipTokenRefresh` vẫn bắt buộc cho refresh và auth lifecycle để ngăn vòng lặp
401. `skipAuthFailureHandling` bảo vệ phiên hiện tại khỏi expected auth lifecycle
401.

## Refresh single-flight và retry một lần

**Trạng thái:** accepted.

Concurrent 401 dùng chung một refresh promise. Request có `hasRetried` không
được refresh lại. Khi phục hồi thất bại, token và authenticated query cache bị
xóa.

Mọi thay đổi phải giữ ba invariant: không refresh storm, không infinite loop,
không để cache của user cũ sau mất phiên.

## Zustand chỉ sở hữu auth client state

**Trạng thái:** accepted.

Token được persist; claims/roles/session status derive lại. Server data dùng
React Query. Lý do: một nguồn cache, invalidation rõ và không persist response
nhạy cảm ngoài nhu cầu.

## Query keys là factory theo module

**Trạng thái:** accepted.

Không dùng string/array key ad hoc trong component. Mỗi API method có một options
factory cùng tên và coverage test. Hierarchical prefixes cho phép invalidate ở
mức resource/list/detail.

## Wire date là ISODateString

**Trạng thái:** accepted.

Backend JSON serialize ngày thành string; frontend contract không giả định
`Date`. Chuyển `ISODateString` thành `Date` tại UI/domain calculation boundary.
Không có global date revival interceptor.

## Enum-like object thay TypeScript enum

**Trạng thái:** accepted.

Pattern `const ... as const` cung cấp runtime values + union type, tương thích
TypeScript `erasableSyntaxOnly` và tránh emitted enum code. Các module có value
set khác nhau phải dùng tên riêng, ví dụ `CourseMediaType`.

## System Management là canonical database model source

**Trạng thái:** accepted.

`src/entities/models` mirror model graph từ System Management. DTO/VM vẫn mirror
module/controller sở hữu vì Course và System có response shapes khác nhau.

Không duplicate model theo module trừ khi backend thật sự có wire contract khác;
trường hợp đó dùng response type có prefix rõ như `SystemCourseResponse`.

## Frontend policy chỉ là UX gate

**Trạng thái:** accepted.

JWT decode trong browser không xác minh chữ ký và state có thể bị sửa. Route
guard/action visibility dùng chung frontend policy, nhưng backend authorization
luôn authoritative. Denied route hiện render not-found để giảm disclosure.

## Tailwind không import preflight

**Trạng thái:** accepted.

Dự án dùng Tailwind theme/utilities cùng Ant Design. Không import base/preflight
để tránh reset style Ant Design ngoài ý muốn. Nếu thay đổi, cần visual regression
đủ rộng.

## Cách đề xuất decision mới

Một decision cần ghi:

1. Bối cảnh và vấn đề cụ thể.
2. Các lựa chọn thực tế.
3. Quyết định và trạng thái: proposed/accepted/deprecated/superseded.
4. Lý do và trade-offs.
5. Hệ quả/migration plan.
6. Source files và tests bị ảnh hưởng.

Nếu quyết định lớn hơn phạm vi file này, tạo
`docs/adr/NNNN-short-decision-name.md` và thêm liên kết tại đây. Không ghi ADR
cho lựa chọn cục bộ dễ đảo ngược.

## Template ADR

```md
# NNNN - Tên quyết định

Status: proposed | accepted | deprecated | superseded

## Context

Vấn đề và constraints.

## Decision

Quyết định cụ thể.

## Consequences

Lợi ích, chi phí, migration và follow-up.
```
