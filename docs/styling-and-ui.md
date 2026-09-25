# Styling và UI

## Ba lớp styling

| Công cụ         | Dùng cho                                                |
| --------------- | ------------------------------------------------------- |
| Tailwind CSS v4 | Layout, spacing, typography, responsive utilities       |
| Ant Design      | Component phức tạp như Table, Modal, Select, DatePicker |
| SCSS            | Global/project-specific styles, variables và mixins     |

Không chọn công cụ theo sở thích từng file. Dùng Tailwind cho composition, Ant
Design cho behavior/accessibility phức tạp, SCSS cho rule không biểu diễn gọn
bằng utilities.

## Tailwind hiện tại

`src/app/styles/index.css` import `theme` và `utilities`:

```css
@layer theme, base, components, utilities;

@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
```

Preflight/base reset không được import để tránh thay đổi mặc định của Ant Design.
Design tokens được đồng bộ từ `Design/shared/Constants` và khai báo bằng
`@theme static`, vì vậy CSS variables vẫn tồn tại kể cả khi chưa có utility nào
dùng đến chúng. Các nhóm chính gồm:

```css
@theme static {
  --color-primary-500: #2558e5;
  --color-secondary-500: #ff6b4a;
  --color-text-primary: var(--color-neutral-900);
  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --text-heading-1: 3.5rem;
  --text-heading-1--line-height: 1.1;
}
```

Typography có các class composition sẵn:

```tsx
<h1 className="typo-heading-1">Tiêu đề</h1>
<p className="typo-body-normal-regular">Nội dung</p>
<strong className="typo-body-small-bold">Nhãn</strong>
```

Có thể dùng token trực tiếp qua Tailwind, ví dụ `bg-primary-500`,
`text-neutral-600`, `border-border-default`, hoặc qua TypeScript:

```ts
import { ColorTokens, TypographyTokens } from "@/shared/constants/design-tokens";
```

Font Inter được tải từ Google Fonts trong `index.html`, với weight 400 và 700.
Xem [Design tokens](./design-tokens.md) để tra cứu đầy đủ typography, palette,
semantic colors và ví dụ cho từng styling layer.

Ví dụ composition:

```tsx
<main className="mx-auto flex w-full max-w-6xl gap-6 px-4 py-8">
  <aside className="hidden w-64 lg:block" />
  <section className="min-w-0 flex-1" />
</main>
```

## Ant Design theme

`ThemeProvider` dùng `ConfigProvider` với default algorithm và ánh xạ màu,
font, body scale, heading scale từ `ColorTokens` và `TypographyTokens`. Mọi
component Ant Design phải nằm dưới `AppProvider`.

Khi thêm dark mode:

1. Chọn source of truth cho mode (store/system preference).
2. Chuyển `theme.defaultAlgorithm`/`theme.darkAlgorithm` trong provider.
3. Đồng bộ CSS variables/Tailwind tokens.
4. Test contrast, focus, disabled, modal/portal và page reload.
5. Không chỉ đảo background/text trên body.

## SCSS

`global.scss` dùng `_variables.scss` và `_mixins.scss`. Dùng SCSS cho:

- global typography/reset có chủ đích;
- selector phức tạp hoặc third-party overrides;
- reusable mixins không có utility tương ứng.

`_variables.scss` cung cấp cùng primitive/semantic color palette và typography
scale. Các alias cũ `$color-primary`, `$color-primary-hover`,
`$color-primary-active` vẫn được giữ nhưng đã trỏ sang palette thiết kế mới.

Giữ override Ant Design ở scope hẹp; tránh selector global sâu phụ thuộc DOM nội
bộ thư viện vì upgrade dễ vỡ.

## Thư viện SVG icon

SVG dùng như React component nằm trong `src/shared/icons/assets`, được phân nhóm
theo thư mục nguồn. Không đặt component icon trong `public`: Vite chỉ phục vụ
file ở `public` bằng URL và không đưa chúng qua SVGR.

`vite-plugin-svgr` xử lý import có hậu tố `?react`. Public API
`src/shared/icons/index.ts` được sinh tự động và cung cấp named export cho toàn
bộ icon:

```tsx
import { House01Icon, SettingsIcon } from "@/shared/icons";

<House01Icon aria-hidden focusable={false} />;
```

Khi thêm, xóa hoặc đổi tên SVG:

```bash
npm run icons:generate
npm run icons:check
```

Không sửa `src/shared/icons/index.ts` bằng tay. Script codegen chuyển tên file
sang PascalCase và thêm hậu tố `Icon`; ví dụ `Book_Open.svg` thành
`BookOpenIcon`. Codegen dừng với lỗi nếu hai file sinh ra cùng tên export.

SVGR đặt kích thước mặc định thành `1em` và chuyển màu stroke `#0F172A` của bộ
asset sang `currentColor`, vì vậy icon kế thừa kích thước và màu từ component
cha. Icon chỉ mang tính trang trí phải có `aria-hidden` và `focusable={false}`;
icon-only button vẫn phải có accessible name trên button.

## Shared UI primitives

Các thư mục sau hiện chỉ là placeholder/chưa có implementation dùng chung:

- `src/shared/ui/button`;
- `src/shared/ui/input`;
- `src/shared/ui/spinner`;
- `src/shared/ui/error-fallback`.

Không import chúng với giả định đã có component. Khi triển khai một primitive:

1. Xác định API nhỏ và độc lập business domain.
2. Bao các state cần thiết: default, hover, focus, disabled, loading, error.
3. Forward các HTML/Ant Design props phù hợp.
4. Có accessibility semantics.
5. Export trực tiếp từ file component; không tạo barrel `index.ts` chỉ để re-export.
6. Thêm usage example và kiểm tra các trạng thái.

Không bọc Ant Design chỉ để đổi tên component; wrapper phải chuẩn hóa token,
behavior hoặc API có giá trị thật.

## Component states bắt buộc

Page/query UI nên cân nhắc:

- initial loading;
- background fetching;
- empty;
- partial data;
- error và retry;
- disabled/pending mutation;
- forbidden/not-found;
- responsive/mobile;
- keyboard focus.

## Responsive convention

Thiết kế mobile-first. Tránh fixed width không có max/min constraints. Table lớn
cần horizontal scroll hoặc responsive representation, không làm viewport tràn.

## Accessibility checklist

- Semantic elements (`button`, `nav`, `main`, headings theo thứ tự).
- Interactive element dùng keyboard được.
- Focus visible.
- Label/description/error liên kết với input.
- Icon-only button có accessible name.
- Loading dynamic content có text hoặc ARIA phù hợp.
- Màu không là tín hiệu duy nhất.
- Contrast đạt yêu cầu sản phẩm.

## Không nên làm

- Import Tailwind preflight mà không kiểm tra lại Ant Design.
- Dùng inline hardcoded color tràn lan thay token.
- Global override `.ant-*` quá rộng.
- Đưa domain component vào `shared/ui`.
- Tạo CSS class và Tailwind utilities mâu thuẫn trên cùng property.
- Dùng clickable `div` thay button/link.

## Checklist UI mới

- Công cụ styling được chọn đúng mục đích.
- Dùng token thay magic colors khi có thể.
- Đủ loading/empty/error/pending states.
- Responsive và keyboard usable.
- Không phụ thuộc placeholder export.
- Theme light/dark được cân nhắc nếu feature liên quan.
