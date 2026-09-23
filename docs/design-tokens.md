# Design tokens: Typography và màu sắc

Tài liệu này hướng dẫn sử dụng các token được chuẩn hóa từ
`Design/shared/Constants`. Token hiện được cung cấp đồng thời cho Tailwind/CSS,
SCSS, TypeScript và Ant Design.

## Chọn cách sử dụng

| Ngữ cảnh                       | Cách dùng                                         |
| ------------------------------ | ------------------------------------------------- |
| JSX/TSX thông thường           | Class typography và Tailwind color utilities      |
| Responsive hoặc cần ghép style | Tailwind typography utilities                     |
| CSS Module phức tạp            | SCSS variables                                    |
| Cấu hình thư viện/inline style | `ColorTokens`, `TypographyTokens`, `ControlTokens` |
| Component Ant Design           | Dùng bình thường; `ThemeProvider` đã ánh xạ token |

Ưu tiên semantic color như `text.primary`, `surface.card` hoặc
`border.default`. Chỉ dùng primitive palette như `primary[500]` khi cần một
shade cụ thể theo trạng thái thiết kế.

## Typography

Font mặc định là **Inter**, tải hai weight `400` và `700` từ Google Fonts.

### Thang heading

| Token     | Class dựng sẵn   | Font size | Line height | Weight |
| --------- | ---------------- | --------: | ----------: | -----: |
| Heading 1 | `typo-heading-1` |     56 px |     61.6 px |    700 |
| Heading 2 | `typo-heading-2` |     48 px |     52.8 px |    700 |
| Heading 3 | `typo-heading-3` |     40 px |       44 px |    700 |
| Heading 4 | `typo-heading-4` |     32 px |     35.2 px |    700 |
| Heading 5 | `typo-heading-5` |     24 px |     26.4 px |    700 |
| Heading 6 | `typo-heading-6` |     20 px |       22 px |    700 |

Class typography chỉ quyết định hình thức. Vẫn phải chọn thẻ HTML theo cấu
trúc nội dung, không chọn `h1`–`h6` chỉ dựa trên kích thước:

```tsx
<h1 className="typo-heading-2 text-text-primary">Danh sách khóa học</h1>
```

### Thang body

| Token  | Class regular              | Class bold              | Font size | Line height |
| ------ | -------------------------- | ----------------------- | --------: | ----------: |
| Large  | `typo-body-large-regular`  | `typo-body-large-bold`  |     20 px |       28 px |
| Medium | `typo-body-medium-regular` | `typo-body-medium-bold` |     18 px |     25.2 px |
| Normal | `typo-body-normal-regular` | `typo-body-normal-bold` |     16 px |     22.4 px |
| Small  | `typo-body-small-regular`  | `typo-body-small-bold`  |     14 px |     19.6 px |

```tsx
<p className="typo-body-normal-regular text-text-secondary">
  Nội dung mô tả khóa học.
</p>

<span className="typo-body-small-bold text-primary-700">
  Đang học
</span>
```

### Typography responsive

Khi kích thước cần thay đổi theo breakpoint, dùng Tailwind token trực tiếp và
ghép weight tương ứng:

```tsx
<h1 className="text-heading-4 font-bold md:text-heading-2">
  Responsive heading
</h1>

<p className="text-body-small font-regular md:text-body-normal">
  Responsive body
</p>
```

Các utility khả dụng là `text-heading-1` đến `text-heading-6`,
`text-body-large`, `text-body-medium`, `text-body-normal`, `text-body-small`,
`font-regular` và `font-bold`.

## Màu sắc

### Primitive palettes

| Palette                       | Shades                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------- |
| Primary                       | `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`             |
| Secondary                     | `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`             |
| Neutral                       | `0`, `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`, `950` |
| Success, Warning, Error, Info | `50`, `100`, `500`, `600`, `700`                                                |

Shade `500` là màu chính. `50`–`100` thường dùng làm nền, `600`–`700` dùng
cho icon hoặc text cần độ tương phản cao.

```tsx
<button className="bg-primary-500 text-neutral-0 hover:bg-primary-400 active:bg-primary-600">
  Tiếp tục
</button>

<div className="bg-success-50 text-success-700">
  Hoàn thành bài học
</div>
```

### Semantic colors

| Nhóm       | Token                                                                    | Mục đích                                   |
| ---------- | ------------------------------------------------------------------------ | ------------------------------------------ |
| Background | `primary`, `secondary`, `tertiary`, `elevated`, `overlay`                | Nền trang, canvas, panel, modal và overlay |
| Surface    | `default`, `raised`, `card`, `hover`, `active`, `disabled`               | Bề mặt component và trạng thái             |
| Text       | `primary`, `secondary`, `tertiary`, `placeholder`, `disabled`, `inverse` | Nội dung theo mức độ nhấn mạnh             |
| Border     | `default`, `light`, `strong`, `focus`, `divider`                         | Viền, focus ring và divider                |

Tên utility Tailwind được tạo trực tiếp từ token:

```tsx
<article className="border border-border-default bg-surface-card text-text-primary">
  <p className="text-text-secondary">Nội dung phụ</p>
</article>

<div className="fixed inset-0 bg-background-overlay" />
```

## Sử dụng trong TypeScript

Import từ file token tương ứng trong `src/shared/constants` (các token không
dùng barrel export):

```tsx
import {
  ColorTokens,
  ControlTokens,
  TypographyTokens,
} from "@/shared/constants/design-tokens";

const chartOptions = {
  color: [ColorTokens.primary[500], ColorTokens.secondary[500]],
};

const body = TypographyTokens.body.normal.regular;
const controlHeight = ControlTokens.height.medium;
const emptyStateStyle = {
  fontSize: body.fontSize,
  lineHeight: `${body.lineHeight}px`,
  fontWeight: body.fontWeight,
  color: ColorTokens.text.secondary,
};
```

Các giá trị `fontSize` và `lineHeight` trong TypeScript là số pixel. Với inline
style React, phải thêm hậu tố `px` cho `lineHeight`; nếu truyền số, React hiểu đó
là hệ số line-height không đơn vị.

## Sử dụng trong SCSS

```scss
@use "@/app/styles/variables" as *;

.card {
  color: $color-text-primary;
  background: $color-surface-card;
  border: 1px solid $color-border-default;
}

.title {
  font-family: $font-sans;
  font-size: $font-size-heading-4;
  font-weight: $font-weight-bold;
  line-height: $line-height-heading;
}

.description {
  color: $color-text-secondary;
  font-size: $font-size-body-normal;
  font-weight: $font-weight-regular;
  line-height: $line-height-body;
}
```

Các alias `$color-primary`, `$color-primary-hover` và
`$color-primary-active` được giữ cho code cũ. Code mới nên dùng tên shade hoặc
semantic token rõ nghĩa.

## Ant Design

`ThemeProvider` đã ánh xạ Primary, Info, Success, Warning, Error, text,
background, border, font và heading scale. Không cần truyền lại màu cho từng
component:

```tsx
import { Button, Typography } from 'antd'

<Typography.Title level={2}>Khóa học của tôi</Typography.Title>
<Button type="primary">Tạo khóa học</Button>
```

Chỉ override token ở cấp component khi thiết kế thật sự yêu cầu khác theme
chung; không hard-code lại cùng giá trị HEX trong JSX.

`ControlTokens` hiện quản lý chiều cao small/medium/large, border radius, focus
ring, horizontal padding và kích thước switch. Các giá trị này được ánh xạ ở
`ThemeProvider`, không cần đặt lại trong từng wrapper.

Token và component thật có thể kiểm tra trực quan tại `/typography`; xem
[quy trình duy trì trang preview](./component-preview.md).

## Quy tắc sử dụng

- Không thêm mã HEX trực tiếp nếu đã có token tương ứng.
- Ưu tiên semantic token cho text, surface, background và border.
- Không dùng màu làm tín hiệu duy nhất; trạng thái phải có text hoặc icon phù hợp.
- Giữ thứ tự heading đúng semantic và chỉ dùng typography class để đổi hình thức.
- Không tạo class Tailwind động như `bg-${palette}-500` vì compiler không thể
  phát hiện chắc chắn; dùng mapping class tĩnh.
- Khi thay đổi design source, cập nhật đồng thời TypeScript, CSS/Tailwind, SCSS,
  Ant Design mapping và tài liệu này.

## Nguồn khai báo

- TypeScript: `src/shared/constants/design-tokens.ts`
- Tailwind/CSS và class typography: `src/app/styles/index.css`
- SCSS variables: `src/app/styles/_variables.scss`
- Ant Design mapping: `src/app/providers/theme-provider.tsx`
