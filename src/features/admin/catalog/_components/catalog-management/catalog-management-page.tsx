import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Dropdown, Skeleton } from "antd";
import { CatalogDeleteDialog } from "@/features/admin/catalog/_components/dialog/catalog-delete-dialog";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { Drawer } from "@/shared/components/drawer/drawer";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { Table, type TableProps } from "@/shared/components/table/table";
import { GeneralStatus } from "@/shared/constants";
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
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import { CatalogEditorDialog } from "./catalog-editor-dialog";
import type {
  CatalogConfig,
  CatalogEntry,
  CatalogExtraField,
  CatalogPayload,
} from "./types";
import styles from "./catalog-management.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;
const SEARCH_DEBOUNCE_MS = 350;

const displayValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "-";
  return String(value).trim() || "-";
};

export const CatalogManagementPage = <T extends CatalogEntry>({
  config,
}: {
  config: CatalogConfig<T>;
}) => {
  const { t } = useTranslationCustom({ keyPrefix: "pages.adminCatalog" });
  const { t: tItem } = useTranslationCustom({
    keyPrefix: "layouts.admin.items",
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [viewId, setViewId] = useState<number | null>(null);
  const [editor, setEditor] = useState<{ record: T | null } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const title = tItem(config.itemKey);
  const fields = config.fields ?? [];

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(PAGINATION_CONFIG.initialPage);
      setKeyword(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const request = {
    pageNumber: page,
    pageSize: PAGE_SIZE,
    keyword: keyword || null,
  };
  const listQuery = useQuery({
    queryKey: config.keys.list(request),
    queryFn: ({ signal }) => config.api.pagination(request, { signal }),
  });
  const detailQuery = useQuery({
    queryKey: config.keys.detail(viewId ?? 0),
    queryFn: ({ signal }) => config.api.getById(viewId!, { signal }),
    enabled: viewId !== null,
  });
  const parentQuery = useQuery({
    queryKey: config.keys.active(),
    queryFn: ({ signal }) => config.api.getActive({ signal }),
    enabled: fields.includes("parentId") && editor !== null,
  });
  const refresh = async () =>
    queryClient.invalidateQueries({ queryKey: config.keys.all });
  const createMutation = useMutation({
    mutationFn: (payload: CatalogPayload) => config.api.create(payload),
    onSuccess: refresh,
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CatalogPayload }) =>
      config.api.update(id, payload),
    onSuccess: refresh,
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => config.api.delete(id),
    onSuccess: refresh,
  });
  const records = listQuery.data?.records ?? [];
  const total = listQuery.data?.totalRecords ?? 0;
  const saving = createMutation.isPending || updateMutation.isPending;

  const save = async (payload: CatalogPayload) => {
    try {
      if (editor?.record) {
        await updateMutation.mutateAsync({ id: editor.record.id, payload });
        toast.success(t("updated", { name: title }));
      } else {
        await createMutation.mutateAsync(payload);
        setPage(PAGINATION_CONFIG.initialPage);
        toast.success(t("created", { name: title }));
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
      toast.success(t("deleted", { name: title }));
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };
  const status = (value: T["status"]) => {
    if (value === GeneralStatus.Active)
      return <span className={styles.activeBadge}>{t("status.active")}</span>;
    if (value === GeneralStatus.InActive)
      return (
        <span className={styles.inactiveBadge}>{t("status.inactive")}</span>
      );
    return "-";
  };
  const extraValue = (record: T, field: CatalogExtraField) => {
    if (field === "isDefault") return record.isDefault ? t("yes") : t("no");
    if (field === "parentId")
      return record.parent?.name || displayValue(record.parentId);
    return displayValue(record[field]);
  };
  const columns: TableProps<T>["columns"] = [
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
      width: 90,
      responsive: ["sm"],
      render: (value: string) => (
        <span className={styles.code}>{displayValue(value)}</span>
      ),
    },
    {
      title: t("columns.name"),
      dataIndex: "name",
      key: "name",
      width: 160,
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
      render: (value: string | null) => (
        <span className={styles.descriptionCell} title={value ?? undefined}>
          {displayValue(value)}
        </span>
      ),
    },
    ...fields.map((field) => ({
      title: t(`columns.${field}`),
      key: field,
      width: field === "parentId" ? 150 : 110,
      responsive: ["xxl"] as ["xxl"],
      render: (_: unknown, record: T) => extraValue(record, field),
    })),
    {
      title: t("columns.status"),
      dataIndex: "status",
      key: "status",
      width: 145,
      responsive: ["sm"],
      render: (value: T["status"]) => status(value),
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
              if (key === "edit") setEditor({ record });
              if (key === "delete") setDeleteTarget(record);
            },
          }}
          placement="bottomRight"
          trigger={["click"]}
        >
          <Button
            appearance="icon"
            aria-label={t("actions.menu", { name: record.name })}
            className={styles.menuButton}
          >
            <MoreVerticalIcon aria-hidden focusable={false} />
          </Button>
        </Dropdown>
      ),
    },
  ];

  const detail = detailQuery.data;
  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <h1>{title}</h1>
        <p>{t(`descriptions.${config.itemKey}`)}</p>
      </header>
      <section aria-label={title} className={styles.panel}>
        <div className={styles.toolbarRow}>
          <strong className={styles.tableMeta}>
            {t("total", { total: formatNumber(total, language) })}
          </strong>
          <div className={styles.toolbar}>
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
            <Button
              appearance="primary"
              onClick={() => setEditor({ record: null })}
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
          <Table<T>
            columns={columns}
            dataSource={records}
            fillHeight
            loading={listQuery.isPending || listQuery.isFetching}
            locale={{ emptyText: t("empty") }}
            rowKey="id"
            tableLayout="fixed"
          />
          <AppPagination
            current={page}
            onChange={setPage}
            pageSize={PAGE_SIZE}
            total={total}
          />
        </div>
      </section>
      <Drawer
        onClose={() => setViewId(null)}
        open={viewId !== null}
        title={t("detailTitle", { name: title })}
      >
        {detailQuery.isPending ? (
          <Skeleton active paragraph={{ rows: 5 }} />
        ) : detailQuery.isError ? (
          <div className={styles.errorState}>
            <Alert message={t("detailError")} showIcon type="error" />
            <Button onClick={() => void detailQuery.refetch()}>
              {t("retry")}
            </Button>
          </div>
        ) : (
          detail && (
            <div className={styles.detail}>
              <p>{t("detailDescription")}</p>
              <dl>
                <div>
                  <dt>{t("columns.id")}</dt>
                  <dd>{detail.id}</dd>
                </div>
                <div>
                  <dt>{t("columns.code")}</dt>
                  <dd>{displayValue(detail.code)}</dd>
                </div>
                <div>
                  <dt>{t("columns.name")}</dt>
                  <dd>{displayValue(detail.name)}</dd>
                </div>
                <div>
                  <dt>{t("columns.description")}</dt>
                  <dd>{displayValue(detail.description)}</dd>
                </div>
                {fields.map((field) => (
                  <div key={field}>
                    <dt>{t(`columns.${field}`)}</dt>
                    <dd>{extraValue(detail, field)}</dd>
                  </div>
                ))}
                <div>
                  <dt>{t("columns.status")}</dt>
                  <dd>{status(detail.status)}</dd>
                </div>
                <div>
                  <dt>{t("columns.createdAt")}</dt>
                  <dd>
                    {detail.createdAt &&
                    !Number.isNaN(Date.parse(detail.createdAt))
                      ? formatDate(detail.createdAt, language)
                      : "-"}
                  </dd>
                </div>
              </dl>
              <Button
                appearance="outline"
                onClick={() => {
                  setEditor({ record: detail });
                  setViewId(null);
                }}
              >
                <EditPencil01Icon aria-hidden focusable={false} />
                {t("actions.edit")}
              </Button>
            </div>
          )
        )}
      </Drawer>
      {editor && (
        <CatalogEditorDialog
          blankDescription={config.blankDescription}
          busy={saving}
          fields={fields}
          onClose={() => setEditor(null)}
          onSave={save}
          parentCreateOnly={config.parentCreateOnly}
          parentOptions={parentQuery.data ?? []}
          record={editor.record}
          title={title}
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
