# Button dùng chung

Component `Button` tại `src/shared/components/button` kế thừa `Button` của Ant
Design 6. Thiết kế được audit từ `Design/shared/buttons`: primary, secondary,
outline và icon. Màu, font và trạng thái lấy từ design tokens hiện có.

```tsx
import { Button } from "@/shared/components/button/button";
```

## Chọn biến thể

| `appearance` | Vai trò                      | Default                           | Hover                            | Active                            | Disabled                          |
| ------------ | ---------------------------- | --------------------------------- | -------------------------------- | --------------------------------- | --------------------------------- |
| `primary`    | CTA chính                    | Primary 500                       | Primary 400                      | Primary 600                       | Neutral 100/400                   |
| `secondary`  | Hành động phụ cần nhấn mạnh  | Secondary 500                     | Secondary 400                    | Secondary 600                     | Neutral 100/400                   |
| `outline`    | Hành động phụ nhẹ            | Viền Primary 200, chữ Primary 600 | Nền Primary 50, viền Primary 400 | Nền Primary 100, viền Primary 500 | Viền Neutral 200, chữ Neutral 300 |
| `icon`       | Hành động compact 40 × 40 px | Nền trắng, viền Neutral 200       | Nền Primary 50                   | Nền Primary 100                   | Neutral 100/300                   |

Không truyền `appearance` thì component dùng giao diện Ant Design nguyên bản.
Điều này hữu ích cho các `type="text"`, `type="link"`, `danger`, `ghost` hoặc
`color`/`variant` native. Khi có `appearance`, style EDUMY được ưu tiên; không
kết hợp với các prop màu/kiểu native vì hai hệ thống có thể trái nhau.

```tsx
<Button appearance="primary" onClick={save}>Lưu thay đổi</Button>
<Button appearance="secondary" onClick={buy}>Mua ngay</Button>
<Button appearance="outline" onClick={showDetails}>Xem chi tiết</Button>
<Button type="text" onClick={openMenu}>Mở menu</Button>
```

## Icon và badge

Nút icon cần tên có thể đọc bằng trình hỗ trợ tiếp cận: truyền `aria-label`
diễn đạt hành động. Badge chỉ hiển thị với `appearance="icon"`; nó là trang trí
(`aria-hidden`) nên nếu số lượng quan trọng, đưa số vào `aria-label`.

```tsx
import { BellIcon, ShoppingCart01Icon } from '@/shared/icons'

<Button
  appearance="icon"
  aria-label={`Thông báo, ${unreadCount} chưa đọc`}
  icon={<BellIcon aria-hidden focusable={false} />}
  badgeCount={unreadCount}
  onClick={openNotifications}
/>

<Button
  appearance="icon"
  aria-label={`Giỏ hàng, ${cartCount} sản phẩm`}
  icon={<ShoppingCart01Icon aria-hidden focusable={false} />}
  badgeCount={cartCount}
  badgeTone="accent"
  onClick={openCart}
/>
```

`badgeTone` là `error` (đỏ, mặc định) hoặc `accent` (cam). `badgeCount={0}`
ẩn badge; thêm `badgeShowZero` để hiện số 0. Từ 100 trở lên hiển thị `99+`.
Badge không đổi kích thước nút và chuyển sang màu xám khi nút bị disabled.

## Chức năng kế thừa từ Ant Design

`ButtonProps` mở rộng trực tiếp `antd` `ButtonProps`, nên các props và sự kiện
AntD vẫn dùng bình thường, gồm `loading`, `disabled`, `size`, `shape`, `icon`,
`iconPlacement`, `block`, `href`, `target`, `htmlType`, `onClick`, `className`,
`style`, `title`, `aria-*`, `data-*` và `ref`. `htmlType` mặc định là `button`
để tránh submit form ngoài ý muốn; dùng `htmlType="submit"` trong form.

```tsx
<form onSubmit={handleSubmit}>
  <Button
    appearance="primary"
    htmlType="submit"
    loading={isSaving}
    disabled={!isValid}
    block
  >
    {isSaving ? 'Đang lưu...' : 'Lưu'}
  </Button>
</form>

<Button appearance="outline" href="/vi/courses" target="_self">
  Xem khóa học
</Button>
```

`loading` do AntD quản lý: hiển thị spinner và ngăn click lặp. `disabled`
khóa tương tác và kích hoạt màu disabled của design. `block` giãn chiều ngang
theo container; riêng icon variant luôn cố định 40 × 40 px theo design. Có
thể truyền `className` cho layout cục bộ, nhưng tránh override lại màu/trạng
thái của variant.

## API bổ sung

| Prop            | Kiểu                                              | Mặc định  | Ghi chú                                     |
| --------------- | ------------------------------------------------- | --------- | ------------------------------------------- |
| `appearance`    | `'primary' \| 'secondary' \| 'outline' \| 'icon'` | Không có  | Chọn style EDUMY; bỏ qua để dùng style AntD |
| `badgeCount`    | `number`                                          | Không có  | Chỉ hiện ở `icon`; số âm/không hợp lệ bị ẩn |
| `badgeTone`     | `'error' \| 'accent'`                             | `'error'` | Màu badge                                   |
| `badgeShowZero` | `boolean`                                         | `false`   | Hiện badge khi count bằng 0                 |

Các trạng thái hover/active đến từ CSS thực, không cần đặt class thủ công như
trong file HTML preview. Để thử sau khi sửa component, chạy `npm run lint` và
`npm run build`.
