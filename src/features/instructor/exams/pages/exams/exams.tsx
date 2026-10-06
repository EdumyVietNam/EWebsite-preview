import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Empty, Segmented, Skeleton, Tag } from "antd";
import { useLocation } from "react-router-dom";
import { examApi } from "@/entities/apis/course-module/exam.api";
import { examQueryOptions } from "@/entities/queries/course-module/exam.query";
import type { ExamResponse } from "@/entities/viewmodels/exam-response";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Dialog } from "@/shared/components/dialog/dialog";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { BusinessStatus, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  AddPlusIcon,
  EditPencil01Icon,
  SearchMagnifyingGlassIcon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { formatCurrency } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "../exam-management.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;

const InstructorExamsPage = () => {
  const location = useLocation();
  const { buildPath, navigate, language } = useLocaleRouter();
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorExams,
  });
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ExamResponse | null>(null);
  const [typeFilter, setTypeFilter] = useState<"all" | "standalone" | "course">(
    "all",
  );
  const filter = location.pathname.endsWith("/draft")
    ? BusinessStatus.Draft
    : location.pathname.endsWith("/published")
      ? BusinessStatus.Published
      : undefined;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setKeyword(search.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  // Reset về trang 1 khi đổi bộ lọc (điều chỉnh state trong render thay vì
  // effect để tránh cascading render — pattern React khuyến nghị).
  const [prevFilters, setPrevFilters] = useState({ typeFilter, filter });
  if (prevFilters.typeFilter !== typeFilter || prevFilters.filter !== filter) {
    setPrevFilters({ typeFilter, filter });
    setPage(1);
  }

  const request = useMemo(
    () => ({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
      businessStatus: filter,
    }),
    [filter, keyword, page],
  );
  const query = useQuery(examQueryOptions.instructorPagination(request));
  const records = useMemo(() => {
    const all = query.data?.records ?? [];
    if (typeFilter === "standalone")
      return all.filter(
        (exam) => exam.courseId == null && exam.lessonId == null,
      );
    if (typeFilter === "course")
      return all.filter(
        (exam) => exam.courseId != null || exam.lessonId != null,
      );
    return all;
  }, [query.data?.records, typeFilter]);
  const remove = useMutation({
    mutationFn: (id: number) => examApi.delete(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["course", "exams"] });
      setDeleteTarget(null);
      toast.success(t("list.deleted"));
    },
    onError: (error) => toast.error(getApiError(error).message),
  });
  const headings = {
    all: t("list.headings.all"),
    draft: t("list.headings.draft"),
    published: t("list.headings.published"),
  };
  const heading =
    filter === BusinessStatus.Draft
      ? headings.draft
      : filter === BusinessStatus.Published
        ? headings.published
        : headings.all;
  const statusLabel = (status: number) =>
    status === BusinessStatus.Draft
      ? t("status.draft")
      : status === BusinessStatus.PendingReview
        ? t("status.pending")
        : status === BusinessStatus.Published
          ? t("status.published")
          : t("status.archived");

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <span>{t("list.eyebrow")}</span>
          <h1>{heading}</h1>
          <p>{t("list.description")}</p>
        </div>
        <Button
          appearance="primary"
          className={styles.primaryButton}
          icon={<AddPlusIcon />}
          onClick={() => navigate(buildPath("/instructor-panel/exams/create"))}
        >
          {t("list.create")}
        </Button>
      </header>
      <div className={styles.toolbar}>
        <AppInput
          allowClear
          prefix={<SearchMagnifyingGlassIcon />}
          placeholder={t("list.search")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Segmented
          options={[
            { label: t("list.filterAll"), value: "all" },
            { label: t("list.filterStandalone"), value: "standalone" },
            { label: t("list.filterCourse"), value: "course" },
          ]}
          value={typeFilter}
          onChange={(value) =>
            setTypeFilter(value as "all" | "standalone" | "course")
          }
        />
        <span>
          {t("list.total", {
            count:
              typeFilter === "all"
                ? (query.data?.totalRecords ?? 0)
                : records.length,
          })}
        </span>
      </div>
      {query.isLoading ? (
        <div className={styles.grid}>
          {[1, 2, 3].map((item) => (
            <div className={styles.card} key={item}>
              <Skeleton active />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ApiErrorState
          title={t("common.loadError")}
          error={query.error}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      ) : records.length === 0 ? (
        <div className={styles.empty}>
          <Empty description={t("list.empty")} />
        </div>
      ) : (
        <div className={styles.grid}>
          {records.map((exam) => (
            <article className={styles.card} key={exam.id}>
              <div className={styles.cover}>
                {exam.thumbnailUrl ? (
                  <img alt="" src={exam.thumbnailUrl} />
                ) : (
                  <span>EDUMY EXAM</span>
                )}
                <Tag
                  color={
                    exam.businessStatus === BusinessStatus.Published
                      ? "success"
                      : exam.businessStatus === BusinessStatus.PendingReview
                        ? "processing"
                        : "default"
                  }
                >
                  {statusLabel(exam.businessStatus)}
                </Tag>
              </div>
              <div className={styles.cardBody}>
                {exam.courseId != null || exam.lessonId != null ? (
                  <Tag
                    color="blue"
                    className={styles.courseTag}
                    title={
                      exam.courseTitle
                        ? t("list.attachedCourse", { title: exam.courseTitle })
                        : t("list.courseExam")
                    }
                  >
                    <span className={styles.courseTagLabel}>
                      {exam.courseTitle
                        ? t("list.attachedCourse", { title: exam.courseTitle })
                        : t("list.courseExam")}
                    </span>
                  </Tag>
                ) : (
                  <Tag className={styles.courseTag}>{t("list.standaloneExam")}</Tag>
                )}
                <h2>{exam.title}</h2>
                <p>{exam.description || t("list.noDescription")}</p>
                <div className={styles.meta}>
                  <span>
                    {t("list.questions", { count: exam.totalQuestions })}
                  </span>
                  <span>
                    {t("list.minutes", { count: exam.durationMinutes })}
                  </span>
                </div>
                <strong>
                  {exam.price > 0
                    ? formatCurrency(
                        exam.promotionPrice ?? exam.price,
                        language,
                      )
                    : t("list.free")}
                </strong>
                {exam.status !== GeneralStatus.Active && (
                  <Tag color="error" className={styles.courseTag}>{t("status.disabled")}</Tag>
                )}
                {exam.reviewNote && (
                  <div className={styles.reviewNote}>
                    {t("list.reviewNote", { note: exam.reviewNote })}
                  </div>
                )}
                <div className={styles.actions}>
                  <Button
                    appearance="outline"
                    icon={<EditPencil01Icon />}
                    onClick={() =>
                      navigate(buildPath(`/instructor-panel/exams/${exam.id}`))
                    }
                  >
                    {exam.businessStatus === BusinessStatus.PendingReview
                      ? t("list.view")
                      : t("list.edit")}
                  </Button>
                  {exam.businessStatus === BusinessStatus.Draft &&
                    exam.status === GeneralStatus.Active && (
                      <Button
                        danger
                        icon={<TrashEmptyIcon />}
                        onClick={() => setDeleteTarget(exam)}
                      >
                        {t("list.delete")}
                      </Button>
                    )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {!query.isError && (
        <AppPagination
          current={page}
          pageSize={PAGE_SIZE}
          total={query.data?.totalRecords ?? 0}
          onChange={setPage}
        />
      )}
      <Dialog
        open={deleteTarget != null}
        title={t("list.deleteTitle")}
        okText={t("list.delete")}
        okButtonProps={{ danger: true, loading: remove.isPending }}
        onCancel={() => setDeleteTarget(null)}
        onOk={() => deleteTarget && remove.mutate(deleteTarget.id)}
      >
        {t("list.deleteDescription", { title: deleteTarget?.title ?? "" })}
      </Dialog>
    </section>
  );
};

export default InstructorExamsPage;
