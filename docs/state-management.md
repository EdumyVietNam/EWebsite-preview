# State management

## Chọn công cụ

| Loại state          | Công cụ                    | Ví dụ                               |
| ------------------- | -------------------------- | ----------------------------------- |
| Server state        | TanStack React Query       | course, profile, payment status     |
| Global client state | Zustand                    | access/refresh token, decoded roles |
| Form state          | React Hook Form            | login, course editor                |
| UI state cục bộ     | `useState`/`useReducer`    | modal mở, tab đang chọn             |
| URL state           | React Router search params | filter/shareable pagination         |

Không copy response của React Query sang Zustand. Hai nguồn dữ liệu gây stale
state, đồng bộ phức tạp và làm invalidation mất tác dụng.

## Auth Zustand store hiện tại

`useAuthStore` quản lý:

- `accessToken`, `refreshToken`;
- `claims` đã decode và danh sách `roles`;
- `sessionStatus`: `hydrating`, `refreshing`, `authenticated`, `anonymous`;
- `hasHydrated`;
- actions đặt/xóa token và cập nhật bootstrap status.

Chỉ `accessToken` và `refreshToken` được persist dưới key `edumy-auth`. Claims,
roles và status được dựng lại từ token sau hydration.

Trong component, selector càng hẹp càng tốt:

```tsx
const sessionStatus = useAuthStore((state) => state.sessionStatus);
const setTokens = useAuthStore((state) => state.setTokens);
```

Ngoài React, dùng helper hoặc `getState()`:

```ts
import { getAccessToken, setAuthTokens } from "@/shared/stores/auth";

const token = getAccessToken();
setAuthTokens({ accessToken, refreshToken });
```

## Khi tạo Zustand store mới

Chỉ tạo khi state:

- được dùng ở nhiều nhánh UI không có parent chung hợp lý;
- không phải dữ liệu server;
- không nên đặt vào URL;
- không phải state tạm của một form/component.

Ví dụ skeleton:

```ts
import { create } from "zustand";

interface SidebarState {
  isCollapsed: boolean;
  toggle: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isCollapsed: false,
  toggle: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
}));
```

Nếu persist, chỉ persist trường cần thiết bằng `partialize`; version/migrate phải
được thêm khi shape storage thay đổi không tương thích.

## React Query cache

React Query sở hữu loading/error/data, refetch, caching và request cancellation.
Default hiện tại:

- `staleTime`: 5 phút;
- retry query: 2 lần;
- không refetch khi window focus.

Mutation không có global retry. Các hành vi đặc biệt phải khai báo trong options
factory để mọi consumer dùng giống nhau.

## Logout và mất phiên

- Logout mutation xóa cache của cả bốn module sau khi backend thành công.
- Interceptor phát `auth:unauthorized` khi phiên bị mất.
- `QueryProvider` nghe event và gọi `queryClient.clear()`.

Khi triển khai nút logout, luôn xóa token client trong `finally` để người dùng
thoát được ngay cả khi backend logout lỗi:

```tsx
const queryClient = useQueryClient();
const logout = useMutation(authMutationOptions.logout(queryClient));
const clearTokens = useAuthStore((state) => state.clearTokens);

const handleLogout = async (userId: string) => {
  try {
    await logout.mutateAsync(userId);
  } finally {
    clearTokens();
    queryClient.clear();
  }
};
```

## Các lỗi thiết kế cần tránh

- Lưu `CourseResponse[]` vào Zustand sau mỗi query.
- Đọc toàn bộ store không selector, khiến component rerender không cần thiết.
- Persist modal state hoặc dữ liệu nhạy cảm không cần thiết.
- Đặt navigation/toast vào API object.
- Mutate cache bằng object có thể bị sửa tiếp bên ngoài.
- Dùng Zustand để thay thế query key/invalidation.
