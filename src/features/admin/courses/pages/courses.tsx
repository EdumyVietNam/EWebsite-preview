import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Descriptions, Empty, Form, Skeleton, Tag } from "antd";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { courseApi } from "@/entities/apis/course-module/course.api";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { AppSelect } from "@/shared/components/select/app-select";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { SearchMagnifyingGlassIcon } from "@/shared/icons";
import { formatCurrency, formatDate } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./courses.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;

const AdminCoursesPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourses,
  });
  const { language } = useLocaleRouter();
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<number>(BusinessStatus.PendingReview);
  const [selected, setSelected] = useState<CourseResponse | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [form] = Form.useForm<{ note: string }>();
  const labels: Record<number, string> = {
    [BusinessStatus.PendingReview]: t("status.pendingReview"),
    [BusinessStatus.Published]: t("status.published"),
    [BusinessStatus.Draft]: t("status.draft"),
    [BusinessStatus.Archived]: t("status.archived"),
  };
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
      toast.success(t("toasts.approved"));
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
      toast.success(t("toasts.rejected"));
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
          ? t("toasts.activated")
          : t("toasts.deactivated"),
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
          <span>{t("eyebrow")}</span>
          <h1>{t("title")}</h1>
          <p>{t("description")}</p>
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
          placeholder={t("searchPlaceholder")}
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
      {list.isLoading ? (
        <div className={styles.list}>
          <Skeleton active />
          <Skeleton active />
        </div>
      ) : list.isError ? (
        <ApiErrorState title={t("loadError")} error={list.error} isRetrying={list.isFetching} onRetry={() => void list.refetch()} />
      ) : records.length === 0 ? (
        <div className={styles.empty}>
          <Empty description={t("empty")} />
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
                  {t("counts.sections", { count: item.sections.length })}
                </span>
                <p>{item.description || t("missingDescription")}</p>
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
                  <Tag color="error">{t("status.disabled")}</Tag>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
      {!list.isError && (
        <AppPagination
          current={page}
          pageSize={PAGE_SIZE}
          total={list.data?.totalRecords ?? 0}
          onChange={setPage}
        />
      )}
      <Dialog
        width={860}
        footer={null}
        open={selected != null}
        title={t("review.title")}
        onCancel={() => {
          setSelected(null);
          setRejecting(false);
        }}
      >
        {detail.isLoading ? (
          <Skeleton active />
        ) : detail.isError ? (
          <ApiErrorState compact error={detail.error} isRetrying={detail.isFetching} onRetry={() => void detail.refetch()} />
        ) : !course ? (
          <ApiErrorState compact isRetrying={detail.isFetching} onRetry={() => void detail.refetch()} />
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
                  label: t("review.instructor"),
                  children: course.instructorName || course.creatorId,
                },
                {
                  key: "price",
                  label: t("review.price"),
                  children: formatCurrency(course.price, language),
                },
                {
                  key: "sections",
                  label: t("review.structure"),
                  children: t("review.structureValue", {
                    sections: course.sections.length,
                    lessons: course.sections.reduce(
                      (total, item) => total + item.lessons.length,
                      0,
                    ),
                  }),
                },
                {
                  key: "submitted",
                  label: t("review.submittedAt"),
                  children: course.submittedAt
                    ? formatDate(new Date(course.submittedAt), language, {
                        dateStyle: "short",
                        timeStyle: "short",
                      })
                    : "-",
                },
              ]}
            />
            {course.sections.map((section) => (
              <div className={styles.section} key={section.id}>
                <strong>
                  {section.order}. {section.title}
                </strong>
                <span>
                  {t("counts.lessons", { count: section.lessons.length })}
                </span>
              </div>
            ))}
            {rejecting && (
              <Form
                form={form}
                layout="vertical"
                onFinish={({ note }) => reject.mutate({ id: course.id, note })}
              >
                <Form.Item
                  label={t("rejection.label")}
                  name="note"
                  rules={[
                    {
                      required: true,
                      min: 3,
                      message: t("rejection.required"),
                    },
                  ]}
                >
                  <AppInput.TextArea
                    rows={4}
                    placeholder={t("rejection.placeholder")}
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
                  ? t("actions.deactivate")
                  : t("actions.activate")}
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
                    {t("actions.reject")}
                  </Button>
                  <Button
                    appearance="primary"
                    loading={approve.isPending}
                    onClick={() => approve.mutate(course.id)}
                  >
                    {t("actions.approve")}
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
