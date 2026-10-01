# Component giao diện dùng chung

Tất cả component trong tài liệu này phải có ví dụ chạy thật trên trang
`/typography`. Khi thêm hoặc thay đổi shared component, làm theo
[quy trình cập nhật trang preview](./component-preview.md).

## Lỗi tải dữ liệu API

`ApiErrorState` hiển thị lỗi tải dữ liệu của query và hành động thử lại trên
trang, trong drawer hoặc dialog. Component chuẩn hóa `error` qua `getApiError`,
hiển thị `requestId` nếu backend trả về, và tự dịch tiêu đề, mô tả mặc định cùng
nhãn nút sang `vi/en`. Truyền `title`/`description` khi màn hình cần ngữ cảnh
riêng; dùng `compact` trong khu vực hẹp. `onRetry` nhận callback refetch và
`isRetrying` nhận `query.isFetching` để tránh bấm lặp khi đang tải.

```tsx
import { ApiErrorState } from '@/shared/components/api-error-state/api-error-state'

{query.isError && (
  <ApiErrorState
    error={query.error}
    isRetrying={query.isFetching}
    onRetry={() => void query.refetch()}
  />
)}
```

Component này dùng cho lỗi tải dữ liệu. Lỗi validation và submit form tiếp tục
hiển thị tại field hoặc qua toast theo quy ước form.

## Form controls dựa trên Ant Design

Các wrapper form giữ nguyên props, ref, generic và compound API của Ant Design,
nhưng nhận typography, màu, kích thước và trạng thái từ `ThemeProvider`:

```tsx
import { AppCheckbox } from '@/shared/components/checkbox/app-checkbox'
import { AppDatePicker } from '@/shared/components/date-picker/app-date-picker'
import { AppInput } from '@/shared/components/input/app-input'
import { AppInputNumber } from '@/shared/components/input-number/app-input-number'
import { AppPagination } from '@/shared/components/pagination/app-pagination'
import { AppRadio } from '@/shared/components/radio/app-radio'
import { AppSelect } from '@/shared/components/select/app-select'
import { AppSwitch } from '@/shared/components/switch/app-switch'

<AppInput.Search allowClear onSearch={setKeyword} />
<AppInputNumber min={0} precision={0} placeholder="Nhập số lượng" />
<AppSelect<string> options={options} onChange={setValue} />
<AppDatePicker.RangePicker />
<AppCheckbox.Group options={permissions} />
<AppRadio.Group options={roles} />
<AppSwitch checked={enabled} onChange={setEnabled} />
```

`AppSelect` hoạt động như combobox tìm kiếm theo mặc định: `showSearch` được bật
và nội dung được lọc theo `label` của option. Vẫn có thể truyền toàn bộ Select
props của antd; dùng `showSearch={false}` để trở về select thuần hoặc đổi
`optionFilterProp` khi dữ liệu dùng field khác.

Khi dùng `mode="multiple"` hoặc `mode="tags"`, mỗi option hiển thị checkbox ở
cuối hàng và đồng bộ với trạng thái được chọn. Checkbox này chỉ biểu diễn trạng
thái; keyboard và ARIA selection vẫn do Select quản lý. Truyền
`menuItemSelectedIcon` nếu màn hình cần icon trạng thái khác.

`AppInputNumber` kế thừa `InputNumberProps`, ref và keyboard behavior của antd;
wrapper chỉ đồng bộ font và mặc định chiếm toàn bộ chiều rộng của form field.

Không sửa source antd và không copy component chỉ để đổi style. Nếu design có
thể biểu diễn bằng token, cập nhật `ControlTokens` và cấu hình component trong
`ThemeProvider`. Chỉ thêm wrapper logic khi có behavior dùng chung thực sự.

## Breadcrumb

`AppBreadcrumb` nằm trong `src/shared/components/breadcrumb/app-breadcrumb.tsx`.
Truyền `ariaLabel` và danh sách `items` gồm `label`,
`to?`; phần tử cuối được đánh dấu là trang hiện tại và không render thành link.
`variant="compact"` bỏ margin dưới, phù hợp khi đặt trong layout.

```tsx
import { AppBreadcrumb } from '@/shared/components/breadcrumb/app-breadcrumb'
import { useLocaleRouter } from '@/shared/hooks/use-locale-router'

const { buildPath } = useLocaleRouter() // Bên trong component React

<AppBreadcrumb
  ariaLabel="Vị trí trang"
  items={[{ label: 'Trang chủ', to: buildPath('/') }, { label: 'Khóa học' }]}
  variant="compact"
/>
```

Các layout đã lấy dữ liệu breadcrumb từ route metadata. Với page thuộc router,
không render thêm component này trong page; bật bằng `showInBreadcrumb: true`
trong `src/app/router/route-config.tsx` (xem [hướng dẫn route](./layouts-and-route-config.md#bật-breadcrumb-cho-một-route)).

## Table, Tabs, Dialog, Drawer và ToggleSwitch

`Table`, `Tabs`, `Dialog` và `Drawer` kế thừa Ant Design 6. `ToggleSwitch` là
công tắc ON/OFF dùng chung; tất cả dùng màu và typography EDUMY. Import trực
tiếp file khai báo:

```tsx
import { Button } from "@/shared/components/button/button";
import { Table } from "@/shared/components/table/table";
import type { TableProps } from "@/shared/components/table/table";
import { Tabs } from "@/shared/components/tabs/tabs";
import type { TabsProps } from "@/shared/components/tabs/tabs";
import {
  Dialog,
  DialogActions,
  type DialogProps,
} from "@/shared/components/dialog/dialog";
import { Drawer, type DrawerProps } from "@/shared/components/drawer/drawer";
import {
  ToggleSwitch,
  type ToggleSwitchProps,
} from "@/shared/components/toggle-switch/toggle-switch";
```

Với các wrapper AntD, props và callback vẫn được truyền nguyên vẹn. `className`,
`rootClassName`, `classNames`, `styles`, `style`, `ref` (nếu AntD hỗ trợ) và
`getContainer` có thể dùng để tùy biến từng màn hình. Style mặc định được gắn
qua `rootClassName`, không ghi đè class của caller.
`Table` và `Tabs` ghép static helpers của AntD ngay trong `table.tsx` và
`tabs.tsx`; hai thư mục này không có barrel `index.ts`.

## Pagination

`AppPagination` là component phân trang duy nhất của hệ thống, kế thừa toàn bộ
`PaginationProps` của Ant Design. Component tự áp dụng responsive, ẩn bộ chọn
số dòng và ẩn phân trang một trang theo mặc định; nhãn điều hướng và tổng bản
ghi được localize tập trung. Với controlled pagination, component tự đưa
`current` về trang hợp lệ cuối cùng khi tổng bản ghi giảm sau thao tác xóa.

```tsx
import { AppPagination } from '@/shared/components/pagination/app-pagination'
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'

const pageSize = PAGINATION_CONFIG.pageSize.default

<AppPagination
  current={page}
  pageSize={pageSize}
  total={data.totalRecords}
  onChange={setPage}
/>
```

Không import `Pagination` trực tiếp từ `antd`, không khai báo số trang hoặc
`pageSize` bằng literal trong feature. Chọn preset phù hợp trong
`PAGINATION_CONFIG`; nếu cần một preset mới, bổ sung tại cấu hình này thay vì
tạo component phân trang theo feature. Với server pagination, truyền cùng một
`pageSize` cho API request và `AppPagination`.

## Table

`Table<T>` giữ generic record type cùng các static helper của AntD như
`Table.Column`, `Table.ColumnGroup`, `Table.Summary` và selection constants.
Mặc định bảng có đường phân cách cột, padding ô và typography đồng bộ; dùng
`bordered={false}` nếu cần bỏ đường kẻ. Bảng cuộn ngang khi nội dung rộng hơn
viewport; truyền `scroll={{}}` để tắt cuộn ngang. Empty text mặc định theo ngôn
ngữ hiện tại và có thể override bằng `locale`. Pagination tích hợp của Table
mặc định bị tắt; màn hình phân trang phải dùng `AppPagination` để bảo đảm chỉ
có một behavior và giao diện phân trang trong hệ thống.

```tsx
import { AppPagination } from '@/shared/components/pagination/app-pagination'
import { PAGINATION_CONFIG } from '@/shared/constants/pagination'

type Row = { id: number; name: string }
const columns: TableProps<Row>['columns'] = [
  { title: 'Tên', dataIndex: 'name', key: 'name' },
]

<Table<Row>
  rowKey="id"
  columns={columns}
  dataSource={rows}
  loading={isLoading}
/>
<AppPagination
  current={page}
  pageSize={PAGINATION_CONFIG.pageSize.default}
  total={total}
  onChange={setPage}
/>
```

Server pagination, sorting và filtering vẫn do caller xử lý qua `onChange`;
wrapper không tự gọi API hay thay đổi dữ liệu.

Khi trang có khung bảng flex với chiều cao cố định và phân trang riêng, dùng
`fillHeight` để bảng lấp đầy phần trống. Prop này không tự đặt chiều cao cho khung:

```tsx
<div className={styles.tableFrame}>
  <Table<Row>
    fillHeight
    scroll={{}}
    columns={columns}
    dataSource={rows}
  />
  <AppPagination
    current={page}
    pageSize={PAGINATION_CONFIG.pageSize.default}
    total={total}
    onChange={setPage}
  />
</div>
```

## Tabs

`Tabs` nhận toàn bộ `TabsProps`, `items`, `activeKey`, `onChange`,
`destroyOnHidden`, `tabPlacement` và `type` của AntD. `Tabs.TabPane` vẫn có
để tương thích, nhưng `items` là cách khai báo gọn hơn.

```tsx
<Tabs
  activeKey={activeTab}
  onChange={setActiveTab}
  items={[
    { key: "overview", label: "Tổng quan", children: <Overview /> },
    { key: "history", label: "Lịch sử", children: <History /> },
  ]}
/>
```

## Dialog

`Dialog` là wrapper của `Modal`, dùng `open`, `onCancel`, `onOk`, `footer`,
`confirmLoading`, `mask`, `keyboard` và các props native khác. Nhãn xác nhận/hủy
mặc định theo i18n; `okText` và `cancelText` có thể override. Dialog là
controlled component, caller quản lý trạng thái mở/đóng. Dialog mặc định được
căn giữa viewport; truyền `centered={false}` nếu cần vị trí phía trên theo mặc
định của antd. Nền dialog xám nhạt, khác với nền trắng của input; nội dung dài
tự cuộn trong giới hạn viewport.

```tsx
<Dialog
  title="Xác nhận thay đổi"
  open={isOpen}
  onCancel={() => setOpen(false)}
  onOk={save}
  confirmLoading={isSaving}
>
  Nội dung xác nhận
</Dialog>
```

Với form dùng `footer={null}`, đặt hai nút trong `DialogActions` để chúng có
cùng chiều rộng và chiều cao:

```tsx
<Dialog open={open} footer={null} onCancel={close} title="Chỉnh sửa">
  <form onSubmit={save}>
    {/* fields */}
    <DialogActions>
      <Button onClick={close}>Hủy</Button>
      <Button appearance="primary" htmlType="submit">
        Lưu
      </Button>
    </DialogActions>
  </form>
</Dialog>
```

## Drawer

`Drawer` giữ `placement`, `open`, `onClose`, `footer`, `extra`, `loading`,
`getContainer` và các props native. Chiều rộng mặc định tối đa `28rem` nhưng
không vượt viewport; truyền `width` hoặc `size` để đổi theo nhu cầu. Caller
quản lý trạng thái mở/đóng.

```tsx
<Drawer
  title="Bộ lọc"
  open={isOpen}
  onClose={() => setOpen(false)}
  placement="right"
>
  <FilterForm />
</Drawer>
```

## ToggleSwitch

`ToggleSwitch` là controlled component: truyền `checked` và
`onCheckedChange`. Cần `aria-label` khi không có nhãn hiển thị. Mặc định hiển
thị `ON`/`OFF`; có thể đổi bằng `checkedText` và `uncheckedText`. Nút có
`type="button"`, dùng được với bàn phím và tự giảm chuyển động theo thiết lập
hệ thống.

```tsx
<ToggleSwitch
  aria-label="Trạng thái hoạt động"
  checked={isActive}
  onCheckedChange={setIsActive}
/>
```
