# Trang preview Design System

Trang `/typography` là living catalog dành cho frontend developer. Trang dùng
component thật và đọc token trực tiếp từ code, vì vậy đây là nơi kiểm tra nhanh
giao diện, trạng thái và tính nhất quán trước khi sử dụng component trong feature.

## Phạm vi hiện tại

- Primitive palette và semantic color từ `ColorTokens`.
- Font family, heading scale và body scale từ `TypographyTokens`.
- Các `ControlTokens` dùng bởi Ant Design `ConfigProvider`.
- `Button` và các appearance/trạng thái của dự án.
- `AppInput`, `AppInputNumber`, searchable-combobox `AppSelect`, `AppDatePicker`,
  `AppCheckbox`, `AppRadio`, `AppSwitch` cùng các compound component chính.
- `AppBreadcrumb`, `Tabs`, `MetricCard`, `Table`, `ToggleSwitch`.
- Preview tương tác cho `Dialog`, `Drawer` và toast.

Trang được khai báo tại:

```text
src/features/common/typography/pages/typography.tsx
src/features/common/typography/pages/typography.module.scss
```

Route là public, dùng `UserLayout`, không xuất hiện trong navigation chính và có
thể mở trực tiếp bằng `/vi/typography` hoặc `/en/typography`.

## Quy trình bắt buộc khi thêm shared component

Mỗi khi tạo component mới trong `src/shared/components` hoặc `src/shared/ui`,
developer phải cập nhật trang `/typography` trong cùng pull request:

1. Thêm preview bằng public API thật của component, không dựng một bản HTML/CSS
   mô phỏng riêng.
2. Hiển thị tối thiểu trạng thái mặc định, hover/focus có thể tương tác,
   disabled và loading/error/selected nếu component hỗ trợ.
3. Với compound component, preview các nhánh chính như `Input.Search`,
   `Checkbox.Group` hoặc `DatePicker.RangePicker`.
4. Với overlay/feedback, thêm nút mở để kiểm tra focus management, keyboard,
   portal và thao tác đóng.
5. Dùng nội dung từ cả `vi.json` và `en.json`; không hard-code copy nghiệp vụ
   chỉ cho một ngôn ngữ.
6. Nếu component thêm token mới, cập nhật đồng thời TypeScript token,
   `ConfigProvider`/SCSS/CSS tương ứng và `docs/design-tokens.md`.
7. Cập nhật `docs/shared-components.md` với đường dẫn import, API bổ sung và ví
   dụ sử dụng ngắn.
8. Kiểm tra desktop, mobile, keyboard, focus-visible và reduced motion trước khi
   chạy `npm run lint` và `npm run build`.

Không đưa logic API, dữ liệu production hoặc quyền nghiệp vụ vào catalog. Dữ
liệu preview phải nhỏ, tĩnh và không tạo side effect ngoài state giao diện cục bộ.

## Quy trình khi sửa component hiện có

Nếu thay đổi visual token, variant, state hoặc behavior công khai, cập nhật ví dụ
tương ứng trên `/typography`. Nếu thay đổi chỉ là refactor nội bộ và output không
đổi, không cần thêm preview mới nhưng vẫn phải kiểm tra lại section hiện có.

## Checklist review

- Preview dùng đúng shared import mà feature sẽ sử dụng.
- Props/ref/generic của wrapper vẫn kế thừa component gốc.
- Không override token bằng màu HEX hoặc kích thước cục bộ khi token đã tồn tại.
- Trạng thái focus, disabled, error, loading và selected dễ nhận biết.
- Label/ARIA vẫn đầy đủ và thao tác được bằng bàn phím.
- Trang preview không gọi API và không phụ thuộc tài khoản đăng nhập.
- Locale Việt/Anh và responsive đều hoạt động.
