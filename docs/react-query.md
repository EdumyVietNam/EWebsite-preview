# TanStack React Query

## Quy ước của dự án

Mỗi API method phải có đúng một query hoặc mutation options factory:

- GET/read operation -> `queryOptions`;
- cursor history -> `infiniteQueryOptions`;
- create/update/delete/upload/download/command -> `mutationOptions`.

Tên method ở API object và options object phải giống nhau để contract dễ audit.

## Query key factories

Bốn root factories:

- `authQueryKeys`, `authMutationKeys`;
- `courseQueryKeys`, `courseMutationKeys`;
- `paymentQueryKeys`, `paymentMutationKeys`;
- `systemQueryKeys`, `systemMutationKeys`.

Key có hierarchy từ rộng đến hẹp:

```ts
const courseRootKey = ['course'] as const

courses: () => [...courseRootKey, 'courses'] as const
courseLists: () => [...courseRootKey, 'courses', 'list'] as const
courseList: (params) => [...courseRootKey, 'courses', 'list', params] as const
courseDetails: () => [...courseRootKey, 'courses', 'detail'] as const
courseDetail: (id) => [...courseRootKey, 'courses', 'detail', id] as const
```

Nhờ prefix matching:

- invalidate `courses()` ảnh hưởng mọi dữ liệu course;
- invalidate `courseLists()` chỉ ảnh hưởng list;
- invalidate `courseDetail(id)` chỉ ảnh hưởng một detail.

Không viết array trực tiếp trong component:

```ts
// Sai
useQuery({ queryKey: ['courses', id], queryFn: ... })

// Đúng
useQuery(courseQueryOptions.getById(id))
```

## Query options factory

```ts
export const courseQueryOptions = {
  getById: (id: number) =>
    queryOptions({
      queryKey: courseQueryKeys.courseDetail(id),
      queryFn: ({ signal }) => courseApi.getById(id, { signal }),
      enabled: id > 0,
    }),
} as const
```

Sử dụng:

```tsx
const courseQuery = useQuery(courseQueryOptions.getById(courseId))

if (courseQuery.isPending) return <Loading />
if (courseQuery.isError) return <ErrorMessage error={courseQuery.error} />
if (!courseQuery.data) return <Empty />
return <CourseView course={courseQuery.data} />
```

Factory gom key, query function, cancellation và enabled condition tại một nơi.

## Parameter object và key stability

Options hiện copy params trước khi tạo key/query function:

```ts
pagination: (params: CoursePagingRequest) => {
  const request = { ...params }
  return queryOptions({
    queryKey: courseQueryKeys.courseList(request),
    queryFn: ({ signal }) => courseApi.pagination(request, { signal }),
  })
}
```

Không mutate params object sau khi truyền vào factory. Với nested filters, tạo
object immutable/normalized để key và request luôn đại diện cùng dữ liệu. Query
keys phải chỉ chứa giá trị JSON-serializable ổn định, không chứa `File`, function
hoặc class instance.

## Mutation và invalidation

```tsx
const queryClient = useQueryClient()
const updateCourse = useMutation(courseMutationOptions.update(queryClient))

await updateCourse.mutateAsync(payload)
```

Options:

```ts
update: (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: courseMutationKeys.courses.update(),
    mutationFn: (payload: UpdateCourseRequest) => courseApi.update(payload),
    onSuccess: async (_, payload) =>
      invalidateKeys(
        queryClient,
        courseQueryKeys.courses(),
        courseQueryKeys.courseDetail(payload.id),
      ),
  })
```

Nguyên tắc invalidation:

- Invalidate list chứa resource vừa thay đổi.
- Invalidate detail cụ thể nếu biết ID.
- Invalidate domain phụ thuộc, ví dụ add-to-cart -> enrollments.
- System Course/Exam mutation phải invalidate cache Course module liên quan.
- Chỉ dùng root `.all` khi toàn module thật sự không còn đáng tin.
- Invalidate trong `onSuccess`, không phải trước request.

## Enabled query

Factory detail vô hiệu hóa query nếu ID invalid:

```ts
enabled: id > 0
```

Không gọi hook theo điều kiện. Luôn gọi `useQuery`, điều khiển bằng `enabled`.
Với string identifier dùng `value.length > 0` sau khi normalization nếu cần.

## Pagination

```tsx
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'

const filters = {
  pageNumber,
  pageSize: PAGINATION_CONFIG.pageSize.default,
  keyword: keyword || null,
}

const query = useQuery(courseQueryOptions.pagination(filters))
const records = query.data?.records ?? []
```

Backend Course/System cap page size ở 20; Authentication cho phép tới 100. UI
không nên gửi page size vượt cap của module.

Mỗi combination filter/page tạo cache entry riêng. Đưa filter lên URL search
params nếu trạng thái cần bookmark/share/back-forward.

## Infinite query cho chat

```tsx
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'

const messages = useInfiniteQuery(
  chatQueryOptions.getMessages({
    conversationId,
    pageSize: PAGINATION_CONFIG.pageSize.messages,
  }),
)

const pages = messages.data?.pages ?? []
const allMessages = pages.flatMap((page) => page.messages)
```

Factory dùng `nextCursor` làm `pageParam` và dừng khi `hasMore` false. Khi gửi tin
nhắn hoặc mark read, toàn bộ messages root của conversation được invalidate.

## Polling

Payment status và job progress poll mỗi 3 giây:

```ts
refetchInterval: (query) => {
  const status = query.state.data?.status
  return isTerminal(status) ? false : 3_000
}
```

Polling phải:

- có `enabled` để không gọi với identifier rỗng;
- dừng ở mọi terminal state, kể cả failed/cancelled/expired;
- không retry vô hạn ngoài default query retry;
- cân nhắc refetch khi tab background nếu nghiệp vụ yêu cầu (hiện chưa bật).

## Upload mutation

```tsx
const upload = useMutation(courseMutationOptions.uploadThumbnail(queryClient))

upload.mutate({
  courseId,
  file,
  onUploadProgress: (event) => setLoaded(event.loaded),
})
```

`UploadMutationVariables<T>` mở rộng input với `signal` và progress callback.
Không đặt `File` vào query cache/key.

## Prefetch và imperative access

```ts
await queryClient.prefetchQuery(courseQueryOptions.getById(courseId))

const cached = queryClient.getQueryData(
  courseQueryKeys.courseDetail(courseId),
)
```

Prefetch phù hợp khi hover link hoặc trước navigation. Không gọi API object trực
tiếp rồi tự `setQueryData` trừ khi có chiến lược cache rõ ràng.

## Default configuration

`QueryProvider` hiện cấu hình:

```ts
queries: {
  retry: 2,
  refetchOnWindowFocus: false,
  staleTime: 5 * 60 * 1000,
}
```

Override tại options factory nếu resource có freshness khác. Không override ở
từng component cho cùng một endpoint vì hành vi sẽ phân mảnh.

## Error handling

`query.error` và `mutation.error` được chuẩn hóa thành `ApiError` qua request
wrapper. Dùng `getApiError` khi TypeScript chỉ biết `unknown`. Không toast lỗi
cancelled. Chi tiết xem [Xử lý lỗi](./error-handling.md).

## Checklist query/mutation mới

- Query/mutation key nằm đúng module, có hierarchy và `as const`.
- API/options method cùng tên.
- Query truyền `signal`.
- Có `enabled` cho ID/code có thể invalid.
- Params trong key khớp params gửi request.
- Mutation invalidates đúng list/detail/cross-module dependencies.
- Polling có terminal condition.
- Hành vi cache, invalidation và polling đã được kiểm tra lại.
