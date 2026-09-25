import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Empty, Skeleton, Tag } from "antd";
import { useLocation } from "react-router-dom";
import {
  courseMutationOptions,
  courseQueryOptions,
} from "@/entities/queries/course-module/course.query";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import {
  AddPlusIcon,
  EditPencil01Icon,
  SearchMagnifyingGlassIcon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { toast } from "@/shared/ui/toast/toast-store";
import { CourseStatusTag } from "../_components/course-status-tag";
import styles from "./courses.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;

const InstructorCoursesPage = () => {
  const location = useLocation();
  const { buildPath, navigate } = useLocaleRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CourseResponse | null>(null);
  const filter = location.pathname.endsWith("/draft")
    ? BusinessStatus.Draft
    : location.pathname.endsWith("/published")
      ? BusinessStatus.Published
      : undefined;
  const heading =
    filter === BusinessStatus.Draft
      ? "Khóa học bản nháp"
      : filter === BusinessStatus.Published
        ? "Khóa học đã xuất bản"
        : "Tất cả khóa học";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setKeyword(search.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const request = useMemo(
    () => ({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
      businessStatus: filter,
    }),
    [filter, keyword, page],
  );
  const query = useQuery(courseQueryOptions.instructorPagination(request));
  const remove = useMutation(courseMutationOptions.delete(queryClient));
  const records = query.data?.records ?? [];

  const handleDelete = () => {
    if (!deleteTarget) return;

    remove.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        toast.success("Đã xóa khóa học.");
      },
      onError: (error) => toast.error(getApiError(error).message),
    });
  };

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Không gian giảng dạy</span>
          <h1>{heading}</h1>
          <p>
            Quản lý nội dung, quy trình kiểm duyệt và trạng thái vận hành của
            khóa học.
          </p>
        </div>
        <Button
          appearance="primary"
          icon={<AddPlusIcon />}
          onClick={() =>
            navigate(buildPath("/instructor-panel/courses/create"))
          }
        >
          Tạo khóa học
        </Button>
      </header>
      <div className={styles.toolbar}>
        <AppInput
          allowClear
          prefix={<SearchMagnifyingGlassIcon />}
          placeholder="Tìm theo tên khóa học"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span>{query.data?.totalRecords ?? 0} khóa học</span>
      </div>
      {query.isError && (
        <Alert
          showIcon
          type="error"
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
          description={getApiError(query.error).message}
          message="Không thể tải khóa học"
        />
      )}
      {query.isLoading ? (
        <div className={styles.grid}>
          {[1, 2, 3].map((item) => (
            <div className={styles.card} key={item}>
              <Skeleton active />
            </div>
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className={styles.empty}>
          <Empty description="Chưa có khóa học phù hợp" />
        </div>
      ) : (
        <div className={styles.grid}>
          {records.map((course) => {
            const readOnly =
              course.status !== GeneralStatus.Active ||
              course.businessStatus === BusinessStatus.PendingReview;

            return (
              <article className={styles.card} key={course.id}>
                <div className={styles.cover}>
                  {course.thumbnailUrl ? (
                    <img alt={`Ảnh bìa ${course.title}`} src={course.thumbnailUrl} />
                  ) : (
                    <span>EDUMY</span>
                  )}
                  <CourseStatusTag status={course.businessStatus} />
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.cardMeta}>
                    <span>{course.sections?.length ?? 0} chương</span>
                    <span>{course.totalStudents ?? 0} học viên</span>
                  </div>
                  <h2>{course.title}</h2>
                  <p>{course.description || "Chưa có mô tả khóa học."}</p>
                  {course.status !== GeneralStatus.Active && (
                    <Tag color="error">
                      Đã bị quản trị viên vô hiệu hóa
                    </Tag>
                  )}
                  {course.reviewNote && (
                    <div className={styles.reviewNote}>
                      Phản hồi duyệt: {course.reviewNote}
                    </div>
                  )}
                  <div className={styles.actions}>
                    <Button
                      appearance="outline"
                      icon={<EditPencil01Icon />}
                      onClick={() =>
                        navigate(
                          buildPath(`/instructor-panel/courses/${course.id}`),
                        )
                      }
                    >
                      {readOnly ? "Xem chi tiết" : "Biên soạn"}
                    </Button>
                    {course.businessStatus === BusinessStatus.Draft &&
                      course.status === GeneralStatus.Active && (
                        <Button
                          danger
                          icon={<TrashEmptyIcon />}
                          onClick={() => setDeleteTarget(course)}
                        >
                          Xóa
                        </Button>
                      )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <AppPagination
        current={page}
        pageSize={PAGE_SIZE}
        total={query.data?.totalRecords ?? 0}
        onChange={setPage}
      />
      <Dialog
        open={Boolean(deleteTarget)}
        title="Xóa khóa học?"
        okText="Xóa khóa học"
        okButtonProps={{ danger: true, loading: remove.isPending }}
        onCancel={() => setDeleteTarget(null)}
        onOk={handleDelete}
      >
        Khóa học “{deleteTarget?.title}” sẽ bị xóa khỏi danh sách. Thao tác này
        chỉ áp dụng cho bản nháp chưa có học viên.
      </Dialog>
    </section>
  );
};

export default InstructorCoursesPage;
