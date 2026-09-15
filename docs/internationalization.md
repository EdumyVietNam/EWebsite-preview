# Internationalization (i18n)

## Trạng thái hiện tại

`i18next` và `react-i18next` đã được cài trong `package.json`, nhưng source hiện
chưa có i18n instance, resource files hoặc `I18nextProvider`. Chuỗi UI hiện đang
hardcode tiếng Việt. Vì vậy không gọi `useTranslation()` cho đến khi bootstrap
dưới đây được triển khai.

## Cấu trúc khuyến nghị

```text
src/shared/i18n/
├── config.ts
├── index.ts
└── locales/
    ├── vi/
    │   ├── common.ts
    │   ├── auth.ts
    │   └── courses.ts
    └── en/
        ├── common.ts
        ├── auth.ts
        └── courses.ts
```

Giữ translation resources theo domain/namespace để tránh một JSON lớn và key
collision. `shared/i18n` không import feature/page để giữ dependency direction.

## Khởi tạo

Ví dụ config tối thiểu cần triển khai trước khi dùng:

```ts
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { authEn, authVi, commonEn, commonVi } from './locales'

void i18n.use(initReactI18next).init({
  fallbackLng: 'vi',
  supportedLngs: ['vi', 'en'],
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  resources: {
    vi: { common: commonVi, auth: authVi },
    en: { common: commonEn, auth: authEn },
  },
})

export { i18n }
```

React đã escape text nên `escapeValue: false` là cấu hình i18next phổ biến cho
React; điều này không cho phép render raw HTML. Nội dung rich text vẫn cần
sanitize riêng.

Import config đúng một lần trước render app, ví dụ từ `src/main.tsx`. Nếu chọn
explicit provider, thêm vào provider composition và bảo đảm i18n instance đã
init trước consumer.

## Typed resources

Ưu tiên resource TypeScript `as const` để có thể bổ sung type augmentation cho
translation keys:

```ts
export const authVi = {
  login: {
    title: 'Đăng nhập',
    submit: 'Đăng nhập',
    pending: 'Đang đăng nhập...',
  },
} as const
```

Khi thiết lập typed keys, tạo `i18next.d.ts` trong `src/shared/i18n` và augment
`CustomTypeOptions` dựa trên ngôn ngữ nguồn. Không dùng index signature quá rộng
vì sẽ mất kiểm tra typo key.

## Dùng trong component

```tsx
import { useTranslation } from 'react-i18next'

const LoginTitle = () => {
  const { t } = useTranslation('auth')
  return <h1>{t('login.title')}</h1>
}
```

Quy tắc key:

- key theo meaning, không lấy nguyên câu làm key;
- không nhúng markup HTML vào translation nếu có thể dùng component interpolation;
- namespace theo domain;
- cùng một key phải có cùng placeholders ở mọi locale.

## Interpolation và plural

```ts
t('course.lessonCount', { count: lessonCount })
t('payment.expiresAt', { date: formattedDate })
```

Dùng plural rules của i18next thay vì nối chuỗi. Không đưa raw `Date`/number vào
translation nếu format phụ thuộc locale; format trước bằng `Intl` hoặc tạo helper
locale-aware.

```ts
new Intl.NumberFormat(language, {
  style: 'currency',
  currency: 'VND',
}).format(amount)
```

## Language selection

Khi thêm selector:

- source of truth là i18n current language;
- persist language preference riêng, không thêm vào auth token store;
- fallback `vi` nếu saved/browser language không được hỗ trợ;
- đồng bộ `<html lang="vi">` để accessibility và browser tools đúng;
- cân nhắc invalidating/refetching query chỉ nếu backend response phụ thuộc
  language/header.

## Backend messages

Hiện `ApiError.message` có thể lấy trực tiếp từ backend và fallback tiếng Việt.
Có hai chiến lược:

1. Backend trả localized message theo locale/header.
2. Backend trả stable error code, frontend map code sang translation key.

Chiến lược 2 nhất quán hơn cho đa ngôn ngữ. Không parse message text để suy ra
error code. Luôn có fallback cho code chưa biết.

## Dates, numbers và timezone

- Wire date vẫn là `ISODateString` bất kể locale.
- Parse thành `Date` ở UI rồi format bằng `Intl.DateTimeFormat`.
- Xác định rõ timezone dùng để hiển thị; không cắt chuỗi ISO thủ công.
- Currency/percentage/count format bằng `Intl.NumberFormat`.
- Payload gửi backend không được đổi numeric/date format theo locale.

## Test i18n

- Mọi locale có cùng required key và placeholders.
- Missing key dùng fallback, không render key khó hiểu ở production.
- Test plural 0/1/n và interpolation escaping.
- Test layout với bản dịch dài.
- Test language persistence và `<html lang>`.
- Test error-code mapping và unknown fallback.

## Checklist triển khai i18n

- Instance/provider khởi tạo đúng một lần.
- Supported/fallback languages explicit.
- Resources chia namespace và có typed keys.
- Không raw HTML từ translation.
- `Intl` dùng cho date/number/currency.
- Language preference không trộn auth store.
- Backend error strategy được thống nhất.
- Login, validation, route loading và error fallbacks đã được chuyển hết, không
  để UI nửa translated.

