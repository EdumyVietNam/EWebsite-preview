# Toast notification

## Mục đích

Toast dùng để hiển thị lỗi tổng quát khi người dùng submit form và thông báo
thành công cho các thao tác cần xác nhận. Nội dung lỗi được lấy từ
`getApiError(error).message`, vì vậy ưu tiên message backend trả về và tự dùng
fallback i18n khi backend không cung cấp message.

Toast không tự áp dụng cho:

- `useQuery` hoặc API chỉ dùng để tải dữ liệu;
- mutation nền như refresh session, logout hoặc đánh dấu đã đọc;
- request bị hủy;
- mutation chưa khai báo `meta.showErrorToast`.

## Hành vi mặc định

| Hành vi                 | Giá trị                           |
| ----------------------- | --------------------------------- |
| Vị trí                  | Góc trên bên phải                 |
| Thứ tự                  | Toast mới nối xuống dưới          |
| Số lượng tối đa         | 3 toast                           |
| Thời gian hiển thị      | 2 giây                            |
| Viền thời gian          | Thu dần quanh toast trong 2 giây  |
| Hover hoặc focus        | Nâng nhẹ toast và tạm dừng bộ đếm |
| Rời hover hoặc blur     | Tiếp tục từ thời gian còn lại     |
| Click, Enter hoặc Space | Bắt đầu hiệu ứng đóng ngay        |

Khi toast thứ tư xuất hiện, toast cũ nhất bị loại. Khi hết thời gian hoặc được
đóng thủ công, toast trượt nhẹ sang phải, thu nhỏ và fade-out trước khi bị xóa
khỏi queue. Trên mobile, viewport tự thu theo chiều rộng màn hình. Animation
được tắt nếu thiết bị bật `prefers-reduced-motion`.

Viền progress dùng cùng `TOAST_DURATION_MS` với timer đóng toast. Khi hover hoặc
focus, cả timer và animation viền đều tạm dừng; khi rời khỏi toast chúng tiếp tục
từ thời gian còn lại. Toast success dùng viền xanh lá, toast error dùng viền đỏ.

## Bật toast cho form mutation

Form phải opt-in tại mutation options factory bằng
`meta.showErrorToast: true`:

```ts
import { mutationOptions } from "@tanstack/react-query";
import { authApi } from "@/entities/apis/authen-module/auth.api";
import type { LoginRequest } from "@/entities/dtos/login-request";
import { authMutationKeys } from "@/shared/api/query-keys/auth-mutation-keys";

export const authMutationOptions = {
  login: () =>
    mutationOptions({
      mutationKey: authMutationKeys.login(),
      mutationFn: (payload: LoginRequest) => authApi.login(payload),
      meta: { showErrorToast: true },
    }),
} as const;
```

Component chỉ cần dùng factory như bình thường:

```tsx
const loginMutation = useMutation(authMutationOptions.login());

const submit = handleSubmit((payload) => {
  loginMutation.mutate(payload, {
    onSuccess: () => {
      // Điều hướng, đóng modal hoặc reset form.
    },
  });
});
```

Khi mutation thất bại, `MutationCache` toàn cục tự normalize lỗi và tạo toast.
Không cần thêm `onError` chỉ để hiển thị cùng message.

## Kết hợp với field validation

Client validation của React Hook Form/Zod vẫn hiển thị ngay dưới field và không
tạo toast vì chưa gọi API.

Nếu backend trả `fieldErrors`, component có thể bắt lỗi để map vào các field;
toast tổng quát vẫn được tạo bởi `MutationCache`:

```tsx
const submit = handleSubmit(async (payload) => {
  try {
    await updateCourse.mutateAsync(payload);
  } catch (cause) {
    const error = getApiError(cause);

    for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
      if (field in payload && messages[0]) {
        setError(field as keyof FormValues, { message: messages[0] });
      }
    }
  }
});
```

Không gọi thêm `toast.error(error.message)` trong `catch`, vì mutation đã opt-in
sẽ tạo toast toàn cục và việc gọi lại sẽ gây trùng thông báo.

## Gọi toast thủ công

Dùng public export `toast` cho lỗi phía client, response thành công nhưng
thiếu dữ liệu bắt buộc, hoặc để xác nhận một thao tác đã hoàn tất:

```ts
import { toast } from "@/shared/ui/toast/toast-store";

toast.error(t("errors.missingAccessToken"));
toast.success(t("pages.profileInformation.saved"));
```

`toast.error()` và `toast.success()` đều trả về ID nếu cần đóng toast bằng code:

```ts
const toastId = toast.error(t("errors.missingAccessToken"));

toast.dismiss(toastId);
```

Chỉ gọi `toast.success()` sau khi mutation thành công; không gọi khi request
thất bại. Nội dung thủ công phải lấy từ i18n; không hardcode chuỗi hiển thị
trong component.

## Khi nào không bật `showErrorToast`

Không thêm meta cho các trường hợp sau:

```ts
// Query tải dữ liệu: page tự render ErrorState phù hợp.
useQuery(courseQueryOptions.getById(courseId));

// Mutation nền không bắt nguồn từ form.
mutationOptions({
  mutationKey: systemMutationKeys.notifications.markAsRead(),
  mutationFn: markAsRead,
});
```

Lỗi query nên được xử lý bằng loading/error/empty state tại vùng nội dung.
Không dùng toast thay cho error state vì toast biến mất sau 2 giây và người dùng
không còn thông tin để retry.

## Luồng xử lý

```text
Form submit
  -> mutation có meta.showErrorToast
  -> API thất bại
  -> MutationCache.onError
  -> getApiError(error)
  -> bỏ qua cancelled
  -> toast.error(apiError.message)
  -> tự đóng sau 2 giây hoạt động
```

`ToastViewport` được mount một lần trong `AppProvider`. Không render thêm
viewport trong page, layout, modal hoặc từng feature.

## Files chính

| File                                        | Trách nhiệm                                        |
| ------------------------------------------- | -------------------------------------------------- |
| `src/shared/ui/toast/toast-store.ts`        | Queue, giới hạn, timer, pause/resume và public API |
| `src/shared/ui/toast/toast-viewport.tsx`    | Render toast và xử lý tương tác                    |
| `src/shared/ui/toast/toast.module.scss`     | Vị trí, màu, hover và animation                    |
| `src/app/providers/mutation-error-toast.ts` | Điều kiện opt-in và normalize API error            |
| `src/app/providers/query-provider.tsx`      | Kết nối global `MutationCache.onError`             |

## Checklist form mới

- Mutation của form có `meta: { showErrorToast: true }`.
- Query và mutation nền không bật meta.
- Không gọi toast lần hai trong `catch` cho cùng API error.
- Field validation vẫn hiển thị inline và có ARIA phù hợp.
- Message gọi thủ công dùng i18n key.
- Submit button bị disable khi mutation pending để tránh gửi trùng.
- Chạy `npm run lint` và `npm run build` trước khi merge.
