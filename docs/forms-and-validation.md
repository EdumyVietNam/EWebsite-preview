# Forms và validation

## Stack chuẩn

- React Hook Form quản lý form state và submit.
- Zod định nghĩa client validation.
- `@hookform/resolvers/zod` nối schema với form.
- API request DTO là contract gửi backend.
- `ApiError.fieldErrors` dùng để map backend validation vào fields.

Client validation cải thiện UX; backend validation vẫn là nguồn quyết định.

## Mẫu form cơ bản

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { courseMutationOptions } from "@/entities/queries/course-module/course.query";
import { getApiError } from "@/shared/api/api-error";

const schema = z.object({
  title: z.string().trim().min(1, "Vui lòng nhập tiêu đề"),
  price: z.coerce.number().min(0, "Giá không được âm"),
  courseTypeId: z.coerce.number().int().positive("Vui lòng chọn loại khóa học"),
});

type FormValues = z.infer<typeof schema>;

const CourseForm = () => {
  const queryClient = useQueryClient();
  const mutation = useMutation(courseMutationOptions.create(queryClient));
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", price: 0, courseTypeId: 0 },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
    } catch (cause) {
      const error = getApiError(cause);
      for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
        if (field in values && messages[0]) {
          setError(field as keyof FormValues, { message: messages[0] });
        }
      }
      if (!error.fieldErrors) setError("root", { message: error.message });
    }
  });

  return <form onSubmit={submit}>{/* controls */}</form>;
};
```

## Form values và API DTO

Form shape không phải lúc nào cũng giống request DTO. UI có thể dùng string cho
input số, multi-select objects hoặc local `Date`. Chuyển đổi rõ trong submit:

```ts
const payload: CreateCourseRequest = {
  title: values.title.trim(),
  price: Number(values.price),
  promotionPrice:
    values.promotionPrice === "" ? null : Number(values.promotionPrice),
};
```

Không ép schema form phải extends DTO nếu điều đó khiến UI state khó hiểu.

## Create và edit form

Với edit form, đợi query rồi `reset`:

```tsx
const form = useForm<FormValues>({ defaultValues: emptyValues });

useEffect(() => {
  if (courseQuery.data) {
    form.reset(toFormValues(courseQuery.data));
  }
}, [courseQuery.data, form]);
```

Không gọi `reset` mỗi render. Tách `toFormValues` và `toRequest` thành pure
functions để kiểm tra mapping null/date/enum độc lập.

## Number, date và enum controls

- HTML input trả string; dùng `z.coerce.number()` hoặc `valueAsNumber` có chủ
  đích và xử lý empty/NaN.
- Wire date là `ISODateString`; DatePicker/local state chuyển sang `.toISOString()`
  trước request.
- Select enum dùng runtime constants như `OrderStatus`, không hardcode magic
  number.
- Checkbox boolean nên có default rõ ràng để tránh `undefined` ngoài ý muốn.

## File upload

Giữ `File` trong form/local state, không đưa vào query key hoặc persist store.

```tsx
upload.mutate({
  courseId,
  file: values.thumbnail[0],
  onUploadProgress: (event) => {
    if (event.total) setPercent((event.loaded / event.total) * 100);
  },
});
```

Validate MIME/type/size ở client để phản hồi sớm nhưng backend vẫn phải validate
nội dung và giới hạn thật.

## Pending và double submit

Disable submit khi `mutation.isPending` hoặc form đang submit. Không dựa riêng
vào label button:

```tsx
<button disabled={mutation.isPending || isSubmitting} type="submit">
  {mutation.isPending ? "Đang lưu..." : "Lưu"}
</button>
```

Với action không idempotent như tạo order, double submit có thể tạo dữ liệu
trùng. Backend nên hỗ trợ idempotency nếu nghiệp vụ yêu cầu.

## Accessibility

- Mỗi control có `<label>` liên kết hoặc bọc input.
- Error dùng text rõ ràng; root error có `role="alert"`.
- Field invalid nên có `aria-invalid` và `aria-describedby`.
- Focus field lỗi đầu tiên sau submit nếu form dài.
- Không chỉ dùng màu để biểu thị lỗi.

## Không nên làm

- Gọi API trong Zod refinement async cho mỗi keystroke.
- Nuốt backend field errors và chỉ báo “Có lỗi”.
- Gửi form khi mutation pending.
- Dùng `any` cho form values.
- Lưu password/token trong localStorage form draft.
- Tin client validation là biện pháp bảo mật.

## Checklist form mới

- Schema phản ánh UX và có message tiếng Việt rõ.
- Mapping form -> DTO xử lý trim/null/number/date/enum.
- Pending/error/success states đầy đủ.
- Backend `fieldErrors` được map an toàn.
- Không double submit.
- Label, focus và ARIA hợp lý.
- Pure mapping và validation edge cases đã được rà soát.
