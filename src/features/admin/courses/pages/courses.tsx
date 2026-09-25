import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Descriptions, Empty, Form, Skeleton, Tag } from "antd";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { SearchMagnifyingGlassIcon } from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./courses.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;
const labels: Record<number, string> = {
  [BusinessStatus.PendingReview]: "Chờ duyệt",
  [BusinessStatus.Published]: "Đã xuất bản",
  [BusinessStatus.Draft]: "Bản nháp",
  [BusinessStatus.Archived]: "Đã lưu trữ",
};

const AdminCoursesPage = () => {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<number>(BusinessStatus.PendingReview);
  const [selected, setSelected] = useState<CourseResponse | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [form] = Form.useForm<{ note: string }>();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setKeyword(search.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);
  const list = useQuery({
    queryKey: ["admin-course-review", page, keyword, status],
    queryFn: ({ signal }) =>
      courseApi.reviewPagination(
        {
          pageNumber: page,
          pageSize: PAGE_SIZE,
          keyword: keyword || null,
          businessStatus: status as 0 | 1 | 2 | 3,
        },
        { signal },
      ),
  });
  const detail = useQuery({
    queryKey: ["admin-course-review-detail", selected?.id],
    queryFn: ({ signal }) => courseApi.getReviewById(selected!.id, { signal }),
    enabled: selected != null,
  });
  const refresh = async () => {
    await client.invalidateQueries({ queryKey: ["admin-course-review"] });
    if (selected)
      await client.invalidateQueries({
        queryKey: ["admin-course-review-detail", selected.id],
      });
  };
  const approve = useMutation({
    mutationFn: (id: number) => courseApi.approve(id),
    onSuccess: async () => {
      await refresh();
      setSelected(null);
      toast.success("Khóa học đã được phê duyệt và xuất bản.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const reject = useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      courseApi.reject(id, note),
    onSuccess: async () => {
      await refresh();
      setSelected(null);
      setRejecting(false);
      form.resetFields();
      toast.success("Đã trả khóa học về bản nháp.");
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const activation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      courseApi.setActivation(id, active),
    onSuccess: async (course) => {
      await refresh();
      setSelected(course);
      toast.success(
        course.status === GeneralStatus.Active
          ? "Đã kích hoạt khóa học."
          : "Đã vô hiệu hóa khóa học.",
      );
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const records = list.data?.records ?? [];
  const course = detail.data ?? selected;
  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <span>Kiểm soát chất lượng nội dung</span>
          <h1>Quản lý khóa học</h1>
          <p>
            Duyệt nội dung trước khi xuất bản và kiểm soát trạng thái hoạt động
            trên toàn hệ thống.
          </p>
        </div>
        <div className={styles.summary}>
          <strong>{list.data?.totalRecords ?? 0}</strong>
          <span>{labels[status]?.toLowerCase()}</span>
        </div>
      </header>
      <div className={styles.toolbar}>
        <AppInput
          allowClear
          prefix={<SearchMagnifyingGlassIcon />}
          placeholder="Tìm theo tên khóa học"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <AppSelect
          value={status}
          onChange={(value) => {
            setPage(1);
            setStatus(value);
          }}
          options={Object.entries(labels).map(([value, label]) => ({
            value: Number(value),
            label,
          }))}
        />
      </div>
      {list.isError && (
        <Alert
          showIcon
          type="error"
          message="Không thể tải danh sách kiểm duyệt"
          description={getApiError(list.error).message}
        />
      )}
      {list.isLoading ? (
        <div className={styles.list}>
          <Skeleton active />
          <Skeleton active />
        </div>
      ) : records.length === 0 ? (
        <div className={styles.empty}>
          <Empty description="Không có khóa học trong trạng thái này" />
        </div>
      ) : (
        <div className={styles.list}>
          {records.map((item) => (
            <button
              className={styles.row}
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
            >
              <div className={styles.cover}>
                {item.thumbnailUrl ? (
                  <img alt="" src={item.thumbnailUrl} />
                ) : (
                  "EDUMY"
                )}
              </div>
              <div className={styles.info}>
                <strong>{item.title}</strong>
                <span>
                  {item.instructorName || item.creatorId} ·{" "}
                  {item.sections.length} chương
                </span>
                <p>{item.description || "Chưa có mô tả"}</p>
              </div>
              <div className={styles.rowState}>
                <Tag
                  color={
                    item.businessStatus === BusinessStatus.PendingReview
                      ? "processing"
                      : item.businessStatus === BusinessStatus.Published
                        ? "success"
                        : "default"
                  }
                >
                  {labels[item.businessStatus]}
                </Tag>
                {item.status !== GeneralStatus.Active && (
                  <Tag color="error">Vô hiệu hóa</Tag>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
      <AppPagination
        current={page}
        pageSize={PAGE_SIZE}
        total={list.data?.totalRecords ?? 0}
        onChange={setPage}
      />
      <Dialog
        width={860}
        footer={null}
        open={selected != null}
        title="Hồ sơ kiểm duyệt khóa học"
        onCancel={() => {
          setSelected(null);
          setRejecting(false);
        }}
      >
        {detail.isLoading || !course ? (
          <Skeleton active />
        ) : (
          <div className={styles.review}>
            <div className={styles.reviewHero}>
              {course.thumbnailUrl && <img alt="" src={course.thumbnailUrl} />}
              <div>
                <Tag>{labels[course.businessStatus]}</Tag>
                <h2>{course.title}</h2>
                <p>{course.description}</p>
              </div>
            </div>
            <Descriptions
              bordered
              column={{ xs: 1, sm: 2 }}
              size="small"
              items={[
                {
                  key: "creator",
                  label: "Giảng viên",
                  children: course.instructorName || course.creatorId,
                },
                {
                  key: "price",
                  label: "Giá",
                  children: `${course.price.toLocaleString("vi-VN")} ₫`,
                },
                {
                  key: "sections",
                  label: "Cấu trúc",
                  children: `${course.sections.length} chương / ${course.sections.reduce((total, item) => total + item.lessons.length, 0)} bài`,
                },
                {
                  key: "submitted",
                  label: "Gửi duyệt",
                  children: course.submittedAt
                    ? new Date(course.submittedAt).toLocaleString("vi-VN")
                    : "-",
                },
              ]}
            />
            {course.sections.map((section) => (
              <div className={styles.section} key={section.id}>
                <strong>
                  {section.order}. {section.title}
                </strong>
                <span>{section.lessons.length} bài học</span>
              </div>
            ))}
            {rejecting && (
              <Form
                form={form}
                layout="vertical"
                onFinish={({ note }) => reject.mutate({ id: course.id, note })}
              >
                <Form.Item
                  label="Lý do từ chối"
                  name="note"
                  rules={[
                    {
                      required: true,
                      min: 3,
                      message: "Vui lòng nêu lý do cụ thể",
                    },
                  ]}
                >
                  <AppInput.TextArea
                    rows={4}
                    placeholder="Nêu rõ nội dung cần giảng viên điều chỉnh..."
                  />
                </Form.Item>
              </Form>
            )}
            <div className={styles.actions}>
              <Button
                appearance="outline"
                loading={activation.isPending}
                onClick={() =>
                  activation.mutate({
                    id: course.id,
                    active: course.status !== GeneralStatus.Active,
                  })
                }
              >
                {course.status === GeneralStatus.Active
                  ? "Vô hiệu hóa"
                  : "Kích hoạt"}
              </Button>
              {course.businessStatus === BusinessStatus.PendingReview && (
                <>
                  <Button
                    danger
                    onClick={() =>
                      rejecting ? form.submit() : setRejecting(true)
                    }
                    loading={reject.isPending}
                  >
                    Từ chối
                  </Button>
                  <Button
                    appearance="primary"
                    loading={approve.isPending}
                    onClick={() => approve.mutate(course.id)}
                  >
                    Phê duyệt & xuất bản
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </section>
  );
};
export default AdminCoursesPage;
