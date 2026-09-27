# Types và backend contracts

## Phân loại contract

| Loại               | Vị trí                                    | Ý nghĩa                                   |
| ------------------ | ----------------------------------------- | ----------------------------------------- |
| Model/entity       | `src/entities/models/*.type.ts`           | Graph database chuẩn từ System Management |
| Request DTO        | `src/entities/dtos/<name>/index.ts`       | Body/query object gửi backend             |
| View model         | `src/entities/viewmodels/<name>/index.ts` | Payload trả về cho browser/SignalR        |
| Shared wire type   | `src/shared/types/*.ts`                   | Envelope, paging, date, UUID, base entity |
| Enum-like constant | `src/shared/constants/index.ts`           | Giá trị runtime khớp enum backend         |

Không dùng database model làm response mặc định. Ưu tiên VM/response mà controller
thực sự trả về; model chỉ dùng khi endpoint trả entity trực tiếp hoặc cần mô tả
navigation graph chuẩn.

## Entity model convention

Mỗi entity có một file kết thúc bằng `.type.ts`:

```text
src/entities/models/
├── course.type.ts
└── courseComment.type.ts
```

Ví dụ:

```ts
import type { BusinessStatus } from "@/shared/constants";
import type { BaseEntity } from "@/shared/types/base-entity";

export interface Course extends BaseEntity {
  title: string;
  price: number;
  promotionPrice: number | null;
  businessStatus: BusinessStatus;
}
```

`BaseEntity` nằm ở `src/shared/types/base-entity.ts` vì nhiều entity cùng dùng:

- audit fields: `createdAt`, `createdBy`, `updatedAt`;
- identity/display fields: `id`, `code`, `name`, `description`;
- ordering/default/status fields.

Không gộp định nghĩa shared type vào một barrel; import trực tiếp file cần dùng.

## DTO và view model

Mỗi contract có folder kebab-case và `index.ts`:

```ts
// src/entities/dtos/course-paging-request/index.ts
import type { PagingRequest } from "@/shared/types/paging-request";

export interface CoursePagingRequest extends PagingRequest {
  courseTypeId?: number | null;
  tagId?: number | null;
  subjectCategoryId?: number | null;
}
```

Consumer dùng type trực tiếp:

```ts
import type { CoursePagingRequest } from "@/entities/dtos/course-paging-request";
```

Quy tắc nullability:

- `field?: T`: client có thể bỏ field khi gửi hoặc response đôi khi không có
  property theo contract thực tế.
- `field: T | null`: JSON có property nhưng backend cho phép `null`.
- `field?: T | null`: cả absent và explicit null đều hợp lệ.
- Không thêm `?` chỉ để TypeScript im lặng; kiểm tra C# nullable annotations,
  binding model và JSON thật.

## Vì sao dùng ISODateString thay vì Date

JSON không truyền object `Date`; backend `DateTime`/`DateTimeOffset` được serialize
thành chuỗi ISO. Vì vậy wire contract phải là:

```ts
export type ISODateString = string;
```

Điều này tránh khai báo sai rằng response có các method như `getTime()`.
Chuyển đổi tại nơi sử dụng:

```ts
const createdAt = new Date(course.createdAt);
const label = new Intl.DateTimeFormat("vi-VN").format(createdAt);
```

Khi gửi ngày, serialize rõ ràng:

```ts
const payload = { startsAt: selectedDate.toISOString() };
```

Không đổi toàn bộ response sang `Date` trong interceptor chung vì sẽ mất type
predictability, tốn traversal và khó phân biệt string ngày với string thường.

## Enum-like object và type

Dự án dùng object `as const` thay TypeScript `enum`:

```ts
export const OrderStatus = {
  Pending: 0,
  Paid: 1,
  Failed: 2,
  Cancelled: 3,
  Expired: 4,
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];
```

Ưu điểm: có giá trị runtime để so sánh, union type chính xác, không phát sinh
runtime enum wrapper và tương thích `erasableSyntaxOnly` trong TypeScript config.

Sử dụng:

```ts
const isFinal = status !== OrderStatus.Pending;

const labels: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: "Đang chờ",
  [OrderStatus.Paid]: "Đã thanh toán",
  [OrderStatus.Failed]: "Thất bại",
  [OrderStatus.Cancelled]: "Đã hủy",
  [OrderStatus.Expired]: "Hết hạn",
};
```

Không trộn các enum backend có cùng tên nhưng khác value set. Ví dụ:

- `MediaType` là canonical System enum;
- `CourseMediaType` có thêm `Image` và dịch `Other` từ 3 sang 4;
- `JobType` của System khác `CourseJobType` của Course.

## Role claim và SystemRole

`SystemRole` là enum số trong database. JWT role claim dùng chuỗi
`Admin | Maintainer | Instructor | User`, được khai báo riêng bằng `AuthRole`.
Không viết:

```ts
// Sai: claims.roles là string[], SystemRole.Admin là number.
claims.roles.includes(SystemRole.Admin);
```

Dùng `useAuthorization()` hoặc `AuthRole.Admin`.

## Response envelope và paging

Backend global filter thường trả:

```ts
interface ApiResponse<T> {
  success: boolean;
  error: string;
  data: T;
}
```

`request<T>()` unwrap envelope nên API method khai báo payload `T`, không khai
báo `ApiResponse<T>`:

```ts
courseRequest<CourseResponse>({ method: "GET", url });
```

Paging chuẩn:

```ts
interface PagingResponse<T> {
  pageNumber: number;
  totalRecords: number;
  records: T[] | null;
}
```

UI nên normalize `records ?? []`. Không giả định backend có `totalPages` vì
contract hiện tại không khai báo trường này.

Một số endpoint backend tự trả anonymous object `{ success, data }` rồi bị
global filter wrap lần nữa. Với những endpoint đó, nested envelope là một phần
của `T` và phải được giữ nguyên; xem audit để biết các drift đã xác nhận.

## Quy trình audit contract mới

1. Đọc controller action và route attributes.
2. Xác nhận request lấy từ route, query, body hay form.
3. Theo kiểu return đến VM/DTO thực tế, không chỉ dựa tên method.
4. Xác nhận global response filter có wrap hay không.
5. Kiểm tra C# nullable annotations và giá trị mặc định.
6. Kiểm tra JSON naming/enum/date serialization.
7. Kiểm tra inheritance và ignored navigation properties.
8. Khai báo frontend contract ở đúng nhóm.
9. Export tại file khai báo và dùng `import type` trực tiếp từ file đó.
10. Cập nhật backend audit nếu phát hiện drift/security risk.

## Khi backend thay đổi

- Rename field: cập nhật contract, tất cả consumer và fixtures trong cùng PR.
- Thêm optional field: khai báo đúng optional/null, UI có fallback.
- Đổi enum values: coi là breaking change; audit cả cache/polling/labels.
- Đổi route/verb: cập nhật API object và API reference.
- Đổi envelope: cập nhật `request.ts` và kiểm tra unwrap trước khi sửa từng endpoint.
- Trả entity nhạy cảm: yêu cầu backend tạo safe response DTO, không chỉ ẩn field
  bằng TypeScript vì dữ liệu vẫn đi qua network.

## Checklist

- Tên TypeScript đã normalize nhưng vẫn trace được về backend.
- Date là `ISODateString`, UUID là `UUID`/string theo wire.
- Enum values khớp module sở hữu.
- Nullability khớp wire contract.
- Không dùng `any` và không ép type để bỏ qua mismatch.
- Consumer import trực tiếp từ file khai báo; không thêm barrel chỉ để re-export.
- API response generic là payload sau unwrap.
