import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Descriptions, Empty, Form, Skeleton, Tag } from "antd";
import { courseMutationOptions, courseQueryOptions } from "@/entities/queries/course-module/course.query";
import type { CreatorResponse } from "@/entities/viewmodels/creator-response";
import { getApiError } from "@/shared/api/api-error";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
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
import { SearchMagnifyingGlassIcon, ChevronDownIcon } from "@/shared/icons";
import { formatCurrency, formatDate } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./courses.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;

type SortKey = "latest" | "titleAsc" | "titleDesc";

const formatCreatorLabel = (creator: Pick<CreatorResponse, "creatorName" | "email" | "creatorId">): string => {
  const name = creator.creatorName?.trim() ? creator.creatorName : (creator.email ?? creator.creatorId);
  return creator.email && creator.creatorName?.trim() ? `${creator.creatorName} (${creator.email})` : name;
};

const sortToRequest = (sort: SortKey): { sortBy: string; isDescending: boolean } => {
  switch (sort) {
    case "titleAsc":
      return { sortBy: "title", isDescending: false };
    case "titleDesc":
      return { sortBy: "title", isDescending: true };
    case "latest":
    default:
      return { sortBy: "submittedAt", isDescending: true };
  }
};

const AdminCoursesPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourses,
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<number | null>(BusinessStatus.PendingReview);
  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [selectedCreator, setSelectedCreator] = useState<CreatorResponse | null>(null);
  const [creatorSearch, setCreatorSearch] = useState("");
  const [creatorKeyword, setCreatorKeyword] = useState("");
  const [sort, setSort] = useState<SortKey>("latest");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [expandedSections, setExpandedSections] = useState<ReadonlySet<number>>(new Set());
  const [examsExpanded, setExamsExpanded] = useState(false);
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
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCreatorKeyword(creatorSearch.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [creatorSearch]);
  const creators = useQuery(
    courseQueryOptions.creators({
      keyword: creatorKeyword || null,
      take: 50,
    }),
  );
  const sortRequest = sortToRequest(sort);
  const list = useQuery(
    courseQueryOptions.reviewPagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
      businessStatus: status as 0 | 1 | 2 | 3 | null,
      creatorId: creatorId || null,
      sortBy: sortRequest.sortBy,
      isDescending: sortRequest.isDescending,
    }),
  );
  const detail = useQuery(courseQueryOptions.getReviewById(selectedId ?? 0));
  const approveMutation = useMutation(courseMutationOptions.approve(queryClient));
  const rejectMutation = useMutation(courseMutationOptions.reject(queryClient));
  const activationMutation = useMutation(courseMutationOptions.setActivation(queryClient));
  const refreshDetail = async (id: number | null) => {
    if (id != null) {
      await queryClient.invalidateQueries({
        queryKey: courseQueryKeys.adminCourseReviewDetail(id),
      });
    }
  };
  const toggleSection = (sectionId: number) => {
    setExpandedSections((previous) => {
      const next = new Set(previous);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };
  const resetDetailUi = () => {
    setSelectedId(null);
    setRejecting(false);
    setExpandedSections(new Set());
    setExamsExpanded(false);
  };
  const hasActiveFilter = keyword !== "" || creatorId != null || status != null;
  const clearFilters = () => {
    setPage(1);
    setSearch("");
    setKeyword("");
    setCreatorId(null);
    setSelectedCreator(null);
    setCreatorSearch("");
    setCreatorKeyword("");
    setStatus(null);
    setSort("latest");
  };
  const selectedFromList = (creators.data ?? []).find(
    (creator) => creator.creatorId === creatorId,
  );
  const pinnedCreator =
    creatorId != null && !selectedFromList ? selectedCreator : null;
  const creatorOptions = [
    { value: null as string | null, label: t("creatorAll") },
    ...(creators.data ?? []).map((creator) => ({
      value: creator.creatorId as string | null,
      label: formatCreatorLabel(creator),
    })),
    ...(pinnedCreator && pinnedCreator.creatorId === creatorId
      ? [
          {
            value: pinnedCreator.creatorId as string | null,
            label: formatCreatorLabel(pinnedCreator),
          },
        ]
      : []),
  ];
  const records = list.data?.records ?? [];
  const course = detail.data;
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
          <span>{status == null ? t("status.all") : labels[status]?.toLowerCase()}</span>
        </div>
      </header>
      <div className={styles.toolbar}>
        <div className={styles.toolbarSearch}>
          <AppInput
            allowClear
            prefix={<SearchMagnifyingGlassIcon />}
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button appearance="outline" onClick={clearFilters} disabled={!hasActiveFilter}>
            {t("clearFilters")}
          </Button>
        </div>
        <div className={styles.toolbarFilters}>
          <AppSelect
            allowClear
            showSearch={false}
            value={status}
            onChange={(value) => {
              setPage(1);
              setSelectedId(null);
              setStatus(value ?? null);
            }}
            placeholder={t("status.all")}
            options={[
              { value: null as number | null, label: t("status.all") },
              ...Object.entries(labels).map(([value, label]) => ({
                value: Number(value) as number | null,
                label,
              })),
            ]}
          />
          <AppSelect<string | null>
            allowClear
            showSearch
            value={creatorId}
            onSearch={setCreatorSearch}
            onChange={(value) => {
              setPage(1);
              setSelectedId(null);
              setCreatorId(value ?? null);
              if (value == null) {
                setSelectedCreator(null);
              } else {
                const found = (creators.data ?? []).find(
                  (creator) => creator.creatorId === value,
                );
                if (found) setSelectedCreator(found);
              }
            }}
            placeholder={t("creatorPlaceholder")}
            loading={creators.isFetching}
            options={creatorOptions}
          />
          <AppSelect<SortKey>
            showSearch={false}
            value={sort}
            onChange={(value) => {
              setPage(1);
              setSort(value ?? "latest");
            }}
            placeholder={t("sortPlaceholder")}
            options={[
              { value: "latest" as SortKey, label: t("sortLatest") },
              { value: "titleAsc" as SortKey, label: t("sortTitleAsc") },
              { value: "titleDesc" as SortKey, label: t("sortTitleDesc") },
            ]}
          />
        </div>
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
          <Empty description={t(hasActiveFilter ? "emptyFiltered" : "empty")} />
        </div>
      ) : (
        <div className={styles.list}>
          {records.map((item) => (
            <button
              className={styles.row}
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setRejecting(false);
                setExpandedSections(new Set());
                setExamsExpanded(false);
              }}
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
                  {item.creatorName || item.instructorName || item.creatorId} ·{" "}
                  {t("counts.sections", { count: item.sectionCount ?? item.sections.length })}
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
        open={selectedId != null}
        title={t("review.title")}
        onCancel={() => {
          resetDetailUi();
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
                  children:
                    course.creatorName || course.instructorName || course.creatorId,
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
            {course.sections.map((section) => {
              const expanded = expandedSections.has(section.id);
              return (
                <div key={section.id}>
                  <button
                    type="button"
                    className={styles.sectionToggle}
                    aria-expanded={expanded}
                    onClick={() => toggleSection(section.id)}
                  >
                    <strong>
                      {section.order}. {section.title}
                    </strong>
                    <span className={styles.sectionMeta}>
                      {t("counts.lessons", { count: section.lessons.length })}
                      <ChevronDownIcon
                        className={expanded ? styles.chevronOpen : styles.chevron}
                      />
                    </span>
                  </button>
                  <div
                    className={expanded ? styles.collapsibleOpen : styles.collapsible}
                  >
                    <div>
                      {section.lessons.length > 0 && (
                        <ul className={styles.lessonList}>
                          {section.lessons.map((lesson) => (
                            <li key={lesson.id}>
                              {lesson.order}. {lesson.title}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {(course.attachedExams ?? []).length === 0 ? (
              <div className={styles.section}>
                <strong>{t("review.attachedExams")}</strong>
                <span>{t("counts.exams", { count: 0 })}</span>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  className={styles.sectionToggle}
                  aria-expanded={examsExpanded}
                  onClick={() => setExamsExpanded((value) => !value)}
                >
                  <strong>{t("review.attachedExams")}</strong>
                  <span className={styles.sectionMeta}>
                    {t("counts.exams", {
                      count: (course.attachedExams ?? []).length,
                    })}
                    <ChevronDownIcon
                      className={examsExpanded ? styles.chevronOpen : styles.chevron}
                    />
                  </span>
                </button>
                <div
                  className={examsExpanded ? styles.collapsibleOpen : styles.collapsible}
                >
                  <div>
                    <ul className={styles.examItemList}>
                      {(course.attachedExams ?? []).map((exam) => (
                        <li className={styles.examItem} key={exam.id}>
                          <strong>{exam.title}</strong>
                          <span>
                            <Tag>{labels[exam.businessStatus]}</Tag>{" "}
                            {t("review.examQuestions", {
                              count: exam.totalQuestions,
                            })}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
            {rejecting && (
              <Form
                form={form}
                layout="vertical"
                onFinish={({ note }) =>
                  rejectMutation.mutate(
                    { id: course.id, note },
                    {
                      onSuccess: async () => {
                        await refreshDetail(course.id);
                        setSelectedId(null);
                        setRejecting(false);
                        form.resetFields();
                        toast.success(t("toasts.rejected"));
                      },
                      onError: (error) => toast.error(getApiError(error).message),
                    },
                  )
                }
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
                loading={activationMutation.isPending}
                onClick={() =>
                  activationMutation.mutate(
                    {
                      id: course.id,
                      active: course.status !== GeneralStatus.Active,
                    },
                    {
                      onSuccess: async (updated) => {
                        await refreshDetail(course.id);
                        toast.success(
                          updated.status === GeneralStatus.Active
                            ? t("toasts.activated")
                            : t("toasts.deactivated"),
                        );
                      },
                      onError: (error) => toast.error(getApiError(error).message),
                    },
                  )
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
                    loading={rejectMutation.isPending}
                  >
                    {t("actions.reject")}
                  </Button>
                  <Button
                    appearance="primary"
                    loading={approveMutation.isPending}
                    onClick={() =>
                      approveMutation.mutate(course.id, {
                        onSuccess: async () => {
                          await refreshDetail(course.id);
                          setSelectedId(null);
                          toast.success(t("toasts.approved"));
                        },
                        onError: (error) => toast.error(getApiError(error).message),
                      })
                    }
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
