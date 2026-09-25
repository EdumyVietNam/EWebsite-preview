import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Dropdown } from "antd";
import { catCourseTypeMutationOptions, catCourseTypeQueryOptions } from "@/entities/queries/system-module/cat-course-type.query";
import type { CreateCourseTypeRequest } from "@/entities/dtos/create-course-type-request";
import type { CourseTypeResponse } from "@/entities/viewmodels/course-type-response";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { Table, type TableProps } from "@/shared/components/table/table";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  EditPencil01Icon,
  FileSearchIcon,
  MoreVerticalIcon,
  SearchMagnifyingGlassIcon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import { CatalogDeleteDialog } from "@/features/admin/catalog/_components/dialog/catalog-delete-dialog";
import { CourseTypeEditorDialog, type CourseTypeEditorState } from "../_components/dialog/course-type-editor-dialog";
import { CourseTypeDetailDrawer } from "../_components/drawer/course-type-detail-drawer";
import { CourseTypeStatusBadge } from "../_components/status/course-type-status-badge";
import styles from "./course-types.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;
const SEARCH_DEBOUNCE_MS = 350;

const AdminCourseTypesPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourseTypes,
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [viewId, setViewId] = useState<number | null>(null);
  const [editor, setEditor] = useState<CourseTypeEditorState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CourseTypeResponse | null>(
    null,
  );
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(PAGINATION_CONFIG.initialPage);
      setKeyword(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const listQuery = useQuery(
    catCourseTypeQueryOptions.pagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const createMutation = useMutation(
    catCourseTypeMutationOptions.create(queryClient),
  );
  const updateMutation = useMutation(
    catCourseTypeMutationOptions.update(queryClient),
  );
  const deleteMutation = useMutation(
    catCourseTypeMutationOptions.delete(queryClient),
  );
  const records = listQuery.data?.records ?? [];
  const total = listQuery.data?.totalRecords ?? 0;
  const saving = createMutation.isPending || updateMutation.isPending;

  const displayValue = (value: string | null | undefined) =>
    value?.trim() || "-";
  const save = async (payload: CreateCourseTypeRequest): Promise<boolean> => {
    try {
      if (editor?.mode === "edit") {
        await updateMutation.mutateAsync({ id: editor.record.id, payload });
        toast.success(t("updated"));
      } else {
        await createMutation.mutateAsync(payload);
        setPage(PAGINATION_CONFIG.initialPage);
        toast.success(t("created"));
      }
      return true;
    } catch (error) {
      toast.error(getApiError(error).message);
      return false;
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      if (records.length === 1 && page > 1) setPage(page - 1);
      setDeleteTarget(null);
      toast.success(t("deleted"));
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  const columns: TableProps<CourseTypeResponse>["columns"] = [
    {
      title: t("columns.ordinal"),
      key: "ordinal",
      width: 56,
      align: "center",
      render: (_, __, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      title: t("columns.code"),
      dataIndex: "code",
      key: "code",
      align: "center",
      width: 80,
      render: (value: string) => (
        <span className={styles.code}>{displayValue(value)}</span>
      ),
    },
    {
      title: t("columns.name"),
      dataIndex: "name",
      key: "name",
      width: 180,
      render: (value: string) => (
        <strong className={styles.recordName} title={value}>
          {displayValue(value)}
        </strong>
      ),
    },
    {
      title: t("columns.description"),
      dataIndex: "description",
      key: "description",
      responsive: ["md"],
      align: "center",
      render: (value: string | null) => (
        <span className={styles.descriptionCell} title={value ?? undefined}>
          {displayValue(value)}
        </span>
      ),
    },
    {
      title: t("columns.status"),
      dataIndex: "status",
      key: "status",
      width: 145,
      responsive: ["sm"],
      render: (value: CourseTypeResponse["status"]) => (
        <CourseTypeStatusBadge status={value} />
      ),
    },
    {
      title: "",
      key: "actions",
      width: 66,
      align: "center",
      render: (_, record) => (
        <Dropdown
          menu={{
            items: [
              {
                key: "view",
                label: t("actions.view"),
                icon: <FileSearchIcon aria-hidden focusable={false} />,
              },
              {
                key: "edit",
                label: t("actions.edit"),
                icon: <EditPencil01Icon aria-hidden focusable={false} />,
              },
              {
                key: "delete",
                label: t("actions.delete"),
                danger: true,
                icon: <TrashEmptyIcon aria-hidden focusable={false} />,
              },
            ],
            onClick: ({ key }) => {
              if (key === "view") setViewId(record.id);
              if (key === "edit") setEditor({ mode: "edit", record });
              if (key === "delete") setDeleteTarget(record);
            },
          }}
          placement="bottomRight"
          trigger={["click"]}
        >
          <Button
            appearance="icon"
            aria-label={t("actions.menu", { name: displayValue(record.name) })}
            className={styles.menuButton}
          >
            <MoreVerticalIcon aria-hidden focusable={false} />
          </Button>
        </Dropdown>
      ),
    },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>

      <section aria-label={t("title")} className={styles.panel}>
        <div className="flex flex-row justify-between">
          <div className={styles.tableMeta}>
            <strong>
              {t("total", { total: formatNumber(total, language) })}
            </strong>
          </div>
          <div className={styles.toolbar}>
            <div className={styles.searchGroup}>
              <div className={styles.searchField}>
                <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
                <AppInput
                  aria-label={t("searchPlaceholder")}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder={t("searchPlaceholder")}
                  type="search"
                  value={searchInput}
                />
              </div>
            </div>
            <Button
              appearance="primary"
              className={styles.addButton}
              onClick={() => setEditor({ mode: "create" })}
            >
              {t("add")}
            </Button>
          </div>
        </div>
        {listQuery.isError && (
          <div className={styles.errorState}>
            <Alert message={t("loadError")} showIcon type="error" />
            <Button onClick={() => void listQuery.refetch()}>
              {t("retry")}
            </Button>
          </div>
        )}
        <div className={styles.tableFrame}>
          <Table<CourseTypeResponse>
            columns={columns}
            dataSource={records}
            fillHeight
            loading={listQuery.isPending || listQuery.isFetching}
            locale={{ emptyText: t("empty") }}
            rowKey="id"
            scroll={{}}
            tableLayout="fixed"
          />
          <AppPagination
            current={page}
            onChange={(nextPage) => setPage(nextPage)}
            pageSize={PAGE_SIZE}
            total={total}
          />
        </div>
      </section>

      <CourseTypeDetailDrawer
        onClose={() => setViewId(null)}
        onEdit={(record) => {
          setEditor({ mode: "edit", record });
          setViewId(null);
        }}
        viewId={viewId}
      />

      {editor && (
        <CourseTypeEditorDialog
          busy={saving}
          editor={editor}
          onClose={() => setEditor(null)}
          onSave={save}
        />
      )}

      <CatalogDeleteDialog
        busy={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void remove()}
        open={deleteTarget !== null}
      />
    </main>
  );
};

export default AdminCourseTypesPage;
