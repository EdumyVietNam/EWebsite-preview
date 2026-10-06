# Internationalization (i18n)

## Trạng thái hiện tại

Runtime i18n đã được cấu hình bằng `i18next` và `react-i18next`. Ứng dụng hỗ trợ
`vi` và `en`, dùng tiếng Việt làm fallback, khởi tạo i18n trước React và đã chuyển
các chuỗi hiện có ở login, loading, route guards, home, not-found và API error.

## Cấu trúc hiện tại

```text
src/shared/lib/i18n/
├── config.ts
├── formatters.ts
├── i18next.d.ts
├── languages.ts
├── resources.ts
└── locales/
    ├── vi.json
    └── en.json
```

Ứng dụng chỉ dùng một namespace nội bộ là `translation`. Mỗi file locale chứa
các object cấp cao theo domain (`common`, `auth`, `pages`, `errors`, ...), sau đó
component chọn đúng nhánh bằng `keyPrefix`. `shared/i18n` không import
feature/page để giữ dependency direction.

## Khởi tạo và public API

`src/main.tsx` chờ `initializeI18n()` trước khi render. Consumer import trực
tiếp từ file khai báo:

```ts
import {
  changeLanguage,
  getCurrentLanguage,
  initializeI18n,
} from "@/shared/lib/i18n/config";
import { SupportedLanguage } from "@/shared/lib/i18n/languages";
```

React đã escape text nên `escapeValue: false` là cấu hình i18next phổ biến cho
React; điều này không cho phép render raw HTML. Nội dung rich text vẫn cần
sanitize riêng.

Resources được bundle cùng frontend và `react.useSuspense` đang tắt. Chưa có
HTTP/lazy translation loader.

## Typed resources

Translation content được khai báo bằng JSON. `vi.json` là shape chuẩn; TypeScript
kiểm tra `en.json` có cùng cấu trúc và module augmentation cung cấp typed keys:

```ts
{
  "auth": {
    "login": {
      "title": "Đăng nhập",
      "actions": {
        "submit": "Đăng nhập",
        "pending": "Đang đăng nhập..."
      }
    }
  }
}
```

Tiếng Việt là shape nguồn; test parity bảo đảm tiếng Anh có cùng leaf keys.

## Dùng trong component

```tsx
import { SP_CONSTANT } from "@/shared/constants";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";

const LoginTitle = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.login,
  });

  return <h1>{t("title")}</h1>;
};
```

`useTranslationCustom` luôn dùng namespace `translation` và yêu cầu
`keyPrefix`. Sau khi prefix là `auth.login`, `t('title')` trỏ tới
`auth.login.title`. Prefix và key đều được TypeScript kiểm tra từ `vi.json`.

## Khai báo domain/prefix mới

Ví dụ thêm màn hình `studyWithdrawalDecision`:

1. Thêm object `studyWithdrawalDecision` với cùng key và placeholder vào cả
   `vi.json` và `en.json`.
2. Khai báo prefix trong `SP_CONSTANT.TRAN_KEYS_PREFIX`:

```ts
export const SP_CONSTANT = {
  TRAN_KEYS_PREFIX: {
    studyWithdrawalDecision: "studyWithdrawalDecision",
  },
} as const;
```

3. Dùng prefix ở component:

```tsx
const { t } = useTranslationCustom({
  keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.studyWithdrawalDecision,
});

t("title");
t("tab.decision");
```

Không khai báo prefix khi nhánh tương ứng chưa tồn tại trong JSON. Type của
`useTranslationCustom` cố ý báo lỗi để tránh key/prefix bị sai chính tả.

Quy tắc key:

- key theo meaning, không lấy nguyên câu làm key;
- không nhúng markup HTML vào translation nếu có thể dùng component interpolation;
- object và prefix theo domain;
- cùng một key phải có cùng placeholders ở mọi locale.

## Interpolation và plural

```ts
t("lessonCount", { count: lessonCount });
t("expiresAt", { date: formattedDate });
```

Dùng plural rules của i18next thay vì nối chuỗi. Không đưa raw `Date`/number vào
translation nếu format phụ thuộc locale; format trước bằng `Intl` hoặc tạo helper
locale-aware.

```ts
new Intl.NumberFormat(language, {
  style: "currency",
  currency: "VND",
}).format(amount);
```

## Language selection

URL là nguồn quyết định ngôn ngữ của page hiện tại. Các URL chính thức có dạng
`/vi/...` hoặc `/en/...`. Thứ tự khởi tạo là locale trên URL, preference đã
persist trong `useLanguageStore`, browser language, rồi fallback `vi`. Region
values như `vi-VN` và `en-US` được normalize.

`LanguageSwitcher` thay locale segment trên URL và giữ nguyên pathname còn lại,
query string và hash. Locale boundary đồng bộ URL vào i18next, Zustand và
`<html lang>`. Zustand language store tách biệt hoàn toàn với auth store.

URL thiếu prefix hiện được redirect sang URL canonical, ví dụ `/login` thành
`/vi/login` hoặc `/en/login`. Khi khai báo top-level page mới cần thêm canonical
redirect tương ứng nếu vẫn muốn hỗ trợ URL cũ không có prefix. Locale không hỗ
trợ như `/fr/login` hiển thị 404.

Axios đọc language hiện tại khi gửi request và gắn `Accept-Language` cho bốn API
clients lẫn refresh-token client. Đổi language không cần tạo lại Axios instance.

## Backend messages

`ApiError.message` ưu tiên message backend đã localized theo `Accept-Language`,
sau đó mới dùng nhánh `errors` trong translation tree. Code ngoài React gọi key
đầy đủ, ví dụ `i18n.t('errors.network')`. Chiến lược dài hạn:

1. Backend trả localized message theo locale/header.
2. Backend trả stable error code, frontend map code sang translation key.

Chiến lược 2 nhất quán hơn cho đa ngôn ngữ. Không parse message text để suy ra
error code. Luôn có fallback cho code chưa biết.

## Dates, numbers và timezone

Hook `useRender` tại `src/shared/hooks/use-render.ts` cung cấp `renderGender`,
`renderTranslation`, `valueOrEmptyChar`, `renderCurrency`, `renderDate`,
`isStatusActive`, `forceUpdate`, `renderDayOfTheWeek` và `renderEnumText`.
Types nằm tại `src/shared/types/render.ts`; import trực tiếp bằng alias `@/`.
Hook theo dõi ngôn ngữ của i18next qua `useTranslationCustom`.

```ts
import { useRender } from '@/shared/hooks/use-render'

const { renderCurrency, renderDate, renderEnumText } = useRender({
  exampleStatus: { vi: { 1: 'Đang hoạt động' }, en: { 1: 'Active' } },
})
renderCurrency({ value: 150000, showUnit: true })
renderDate(new Date(), { dateStyle: 'short' })
renderEnumText('exampleStatus', 1)
```

`renderDate` nhận `Date`, ISO date string hoặc timestamp (milliseconds), cùng
`Intl.DateTimeFormatOptions` thay cho chuỗi format từ thư viện khác. Ngày không
hợp lệ và tiền không hữu hạn trả `-`. Currency mặc định làm tròn tới đồng;
`showUnit` mặc định `false`. Khi không truyền `separator`, dùng formatter theo
locale; `separator: '.' | ','` ghi đè dấu phân cách hàng nghìn, và khi đó
`showUnit: true` thêm hậu tố `VND`.

`renderTranslation` nhận JSON string hoặc object `{ vi: { field: value }, en: ... }`,
trả scalar theo locale hoặc fallback khi JSON/field không hợp lệ.
`valueOrEmptyChar` chỉ thay `null`, `undefined`, chuỗi rỗng, giữ `0` và `false`.
`renderGender` dùng `Gender` và `common.gender`; `isStatusActive` dùng
`GeneralStatus.Active`. `renderEnumText` nhận bảng mô tả qua tham số hook từ
caller, fallback sang chuỗi số khi thiếu mô tả và chuỗi rỗng khi giá trị nullish.
Hỗ trợ key có prefix `cat` khi tra bảng không chứa prefix. Hook không gọi API
hoặc hook khác bên trong các hàm render; caller quản lý query tại layer phù hợp.

- Wire date vẫn là `ISODateString` bất kể locale.
- Parse thành `Date` ở UI rồi format bằng `Intl.DateTimeFormat`.
- Xác định rõ timezone dùng để hiển thị; không cắt chuỗi ISO thủ công.
- Currency/percentage/count format bằng `Intl.NumberFormat`.
- Payload gửi backend không được đổi numeric/date format theo locale.

## Kiểm tra i18n

- Mọi locale có cùng required key và placeholders.
- Missing key dùng fallback, không render key khó hiểu ở production.
- Kiểm tra plural 0/1/n và interpolation escaping.
- Kiểm tra layout với bản dịch dài.
- Kiểm tra language persistence và `<html lang>`.
- Kiểm tra error-code mapping và unknown fallback.

## Checklist thêm nội dung i18n

- Chọn object cấp cao theo domain; không đưa mọi key vào `common`.
- Thêm cùng key và placeholders cho cả `vi` và `en`.
- Thêm prefix vào `SP_CONSTANT.TRAN_KEYS_PREFIX` rồi dùng
  `useTranslationCustom` trong component.
- Không raw HTML từ translation.
- `Intl` dùng cho date/number/currency.
- Language preference không trộn auth store.
- Navigation, auth redirect và return URL luôn giữ locale segment.
- Backend error code mới có fallback rõ ràng.
- Đối chiếu parity giữa các locale, sau đó chạy lint và build để bắt key sai/thiếu.
