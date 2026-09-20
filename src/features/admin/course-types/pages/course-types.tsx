import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Dropdown, Pagination, Skeleton } from "antd";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import {
  catCourseTypeMutationOptions,
  catCourseTypeQueryOptions,
} from "@/entities";
import type { CreateCourseTypeRequest } from "@/entities/dtos";
import type { CourseTypeResponse } from "@/entities/viewmodels";
import { getApiError } from "@/shared/api";
import { Button, Dialog, Drawer, Table, type TableProps } from "@/shared/components";
import { GeneralStatus, type GeneralStatus as GeneralStatusValue } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter, useTranslationCustom } from "@/shared/hooks";
import {
  AddPlusIcon,
  EditPencil01Icon,
  FileSearchIcon,
  MoreVerticalIcon,
  SearchMagnifyingGlassIcon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n";
import { toast } from "@/shared/ui";
import styles from "./course-types.module.scss";

const PAGE_SIZE = 10;

type EditorState = { mode: "create" } | { mode: "edit"; record: CourseTypeResponse };

interface FormValues {
  code: string;
  name: string;
  description: string;
  status: typeof GeneralStatus.Active | typeof GeneralStatus.InActive;
}

interface CourseTypeEditorProps {
  editor: EditorState;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: CreateCourseTypeRequest) => Promise<boolean>;
}

const CourseTypeEditor = ({ editor, busy, onClose, onSave }: CourseTypeEditorProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourseTypes,
  });
  const record = editor.mode === "edit" ? editor.record : null;
  const schema = z.object({
    code: z.string().trim().min(1, t("validation.codeRequired")).max(50, t("validation.codeTooLong")),
    name: z.string().trim().min(1, t("validation.nameRequired")).max(255, t("validation.nameTooLong")),
    description: z.string(),
    status: z.union([z.literal(GeneralStatus.Active), z.literal(GeneralStatus.InActive)]),
  });
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: record?.code ?? "",
      name: record?.name ?? "",
      description: record?.description ?? "",
      status: record?.status === GeneralStatus.InActive ? GeneralStatus.InActive : GeneralStatus.Active,
    },
  });
  const status = useWatch({ control, name: "status" });
  const save = handleSubmit(async (values) => {
    const success = await onSave({
      id: record?.id,
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim() || null,
      status: values.status,
      createdAt: record?.createdAt ?? new Date().toISOString(),
    });
    if (success) onClose();
  });

  return (
    <Dialog
      footer={null}
      onCancel={busy ? undefined : onClose}
      open
      title={t(editor.mode === "edit" ? "editTitle" : "createTitle")}
      width={520}
    >
      <p className={styles.dialogIntro}>{t("formDescription")}</p>
      <form className={styles.form} noValidate onSubmit={(event) => void save(event)}>
        <div className={styles.field}>
          <label htmlFor="course-type-code">{t("columns.code")} <span aria-hidden="true">*</span></label>
          <input
            aria-describedby={errors.code ? "course-type-code-error" : undefined}
            aria-invalid={Boolean(errors.code)}
            autoComplete="off"
            id="course-type-code"
            maxLength={50}
            placeholder={t("codePlaceholder")}
            {...register("code")}
          />
          {errors.code && <small id="course-type-code-error">{errors.code.message}</small>}
        </div>
        <div className={styles.field}>
          <label htmlFor="course-type-name">{t("columns.name")} <span aria-hidden="true">*</span></label>
          <input
            aria-describedby={errors.name ? "course-type-name-error" : undefined}
            aria-invalid={Boolean(errors.name)}
            id="course-type-name"
            maxLength={255}
            placeholder={t("namePlaceholder")}
            {...register("name")}
          />
          {errors.name && <small id="course-type-name-error">{errors.name.message}</small>}
        </div>
        <div className={styles.field}>
          <label htmlFor="course-type-description">{t("columns.description")}</label>
          <textarea
            id="course-type-description"
            placeholder={t("descriptionPlaceholder")}
            rows={4}
            {...register("description")}
          />
        </div>
        {record && (
          <div className={styles.statusControl}>
            <span className={status === GeneralStatus.Active ? styles.activeBadge : styles.inactiveBadge}>
              {t(status === GeneralStatus.Active ? "status.active" : "status.inactive")}
            </span>
            <Button
              appearance="outline"
              disabled={busy}
              onClick={() => setValue("status", status === GeneralStatus.Active ? GeneralStatus.InActive : GeneralStatus.Active, { shouldDirty: true })}
            >
              {t(status === GeneralStatus.Active ? "deactivate" : "activate")}
            </Button>
          </div>
        )}
        <div className={styles.dialogActions}>
          <Button disabled={busy} onClick={onClose}>{t("cancel")}</Button>
          <Button appearance="primary" htmlType="submit" loading={busy}>
            {t(editor.mode === "edit" ? "save" : "create")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};

const AdminCourseTypesPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCourseTypes,
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [viewId, setViewId] = useState<number | null>(null);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CourseTypeResponse | null>(null);
  const listQuery = useQuery(catCourseTypeQueryOptions.pagination({
    pageNumber: page,
    pageSize: PAGE_SIZE,
    keyword: keyword || null,
  }));
  const detailQuery = useQuery(catCourseTypeQueryOptions.getById(viewId ?? 0));
  const createMutation = useMutation(catCourseTypeMutationOptions.create(queryClient));
  const updateMutation = useMutation(catCourseTypeMutationOptions.update(queryClient));
  const deleteMutation = useMutation(catCourseTypeMutationOptions.delete(queryClient));
  const records = listQuery.data?.records ?? [];
  const total = listQuery.data?.totalRecords ?? 0;
  const saving = createMutation.isPending || updateMutation.isPending;

  const displayValue = (value: string | null | undefined) => value?.trim() || "-";
  const displayDate = (value: string | null | undefined) =>
    value && !Number.isNaN(Date.parse(value)) ? formatDate(value, language) : "-";
  const statusBadge = (status: GeneralStatusValue) => status === GeneralStatus.Active
    ? <span className={styles.activeBadge}>{t("status.active")}</span>
    : status === GeneralStatus.InActive
      ? <span className={styles.inactiveBadge}>{t("status.inactive")}</span>
      : "-";

  const save = async (payload: CreateCourseTypeRequest): Promise<boolean> => {
    try {
      if (editor?.mode === "edit") {
        await updateMutation.mutateAsync({ id: editor.record.id, payload });
        toast.success(t("updated"));
      } else {
        await createMutation.mutateAsync(payload);
        setPage(1);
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

  const search = () => {
    setPage(1);
    setKeyword(searchInput.trim());
  };

  const columns: TableProps<CourseTypeResponse>["columns"] = [
    { title: t("columns.ordinal"), key: "ordinal", width: 56, align: "center", render: (_, __, index) => (page - 1) * PAGE_SIZE + index + 1 },
    { title: t("columns.code"), dataIndex: "code", key: "code", width: 105, render: (value: string) => <span className={styles.code}>{displayValue(value)}</span> },
    { title: t("columns.name"), dataIndex: "name", key: "name", render: (value: string) => <strong className={styles.recordName} title={value}>{displayValue(value)}</strong> },
    { title: t("columns.description"), dataIndex: "description", key: "description", width: 190, responsive: ["md"], render: (value: string | null) => <span className={styles.descriptionCell} title={value ?? undefined}>{displayValue(value)}</span> },
    { title: t("columns.status"), dataIndex: "status", key: "status", width: 145, responsive: ["sm"], render: (value: GeneralStatusValue) => statusBadge(value) },
    {
      title: t("columns.actions"), key: "actions", width: 66, align: "center",
      render: (_, record) => (
        <Dropdown
          menu={{
            items: [
              { key: "view", label: t("actions.view"), icon: <FileSearchIcon aria-hidden focusable={false} /> },
              { key: "edit", label: t("actions.edit"), icon: <EditPencil01Icon aria-hidden focusable={false} /> },
              { key: "delete", label: t("actions.delete"), danger: true, icon: <TrashEmptyIcon aria-hidden focusable={false} /> },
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
          <Button appearance="icon" aria-label={t("actions.menu", { name: displayValue(record.name) })} className={styles.menuButton}>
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
        <div className={styles.toolbar}>
          <Button appearance="primary" onClick={() => setEditor({ mode: "create" })}>
            <AddPlusIcon aria-hidden focusable={false} />
            {t("add")}
          </Button>
          <div className={styles.searchGroup}>
            <div className={styles.searchField}>
              <SearchMagnifyingGlassIcon aria-hidden focusable={false} />
              <input
                aria-label={t("searchPlaceholder")}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter") search(); }}
                placeholder={t("searchPlaceholder")}
                type="search"
                value={searchInput}
              />
            </div>
            <Button appearance="outline" onClick={search}>{t("search")}</Button>
            {keyword && (
              <Button aria-label={t("clearSearch")} onClick={() => { setSearchInput(""); setKeyword(""); setPage(1); }}>
                {t("clearSearch")}
              </Button>
            )}
          </div>
        </div>

        <div className={styles.tableMeta}>
          <strong>{t("total", { total: formatNumber(total, language) })}</strong>
        </div>
        {listQuery.isError && (
          <div className={styles.errorState}>
            <Alert message={t("loadError")} showIcon type="error" />
            <Button onClick={() => void listQuery.refetch()}>{t("retry")}</Button>
          </div>
        )}
        <div className={styles.tableFrame}>
          <Table<CourseTypeResponse>
            bordered
            columns={columns}
            dataSource={records}
            loading={listQuery.isPending || listQuery.isFetching}
            locale={{ emptyText: t("empty") }}
            pagination={false}
            rowKey="id"
            scroll={{}}
            tableLayout="fixed"
          />
          <Pagination
            className={styles.pagination}
            current={page}
            hideOnSinglePage={false}
            onChange={(nextPage) => setPage(nextPage)}
            pageSize={PAGE_SIZE}
            showTotal={(count) => t("total", { total: formatNumber(count, language) })}
            total={total}
          />
        </div>
      </section>

      <Drawer
        onClose={() => setViewId(null)}
        open={viewId !== null}
        title={t("detailTitle")}
      >
        {detailQuery.isPending ? (
          <Skeleton active paragraph={{ rows: 5 }} />
        ) : detailQuery.isError ? (
          <div className={styles.errorState}>
            <Alert message={t("detailError")} showIcon type="error" />
            <Button onClick={() => void detailQuery.refetch()}>{t("retry")}</Button>
          </div>
        ) : detailQuery.data ? (
          <div className={styles.detail}>
            <p>{t("detailDescription")}</p>
            <dl>
              <div><dt>{t("columns.id")}</dt><dd>{detailQuery.data.id}</dd></div>
              <div><dt>{t("columns.code")}</dt><dd>{displayValue(detailQuery.data.code)}</dd></div>
              <div><dt>{t("columns.name")}</dt><dd>{displayValue(detailQuery.data.name)}</dd></div>
              <div><dt>{t("columns.description")}</dt><dd>{displayValue(detailQuery.data.description)}</dd></div>
              <div><dt>{t("columns.status")}</dt><dd>{statusBadge(detailQuery.data.status)}</dd></div>
              <div><dt>{t("columns.createdAt")}</dt><dd>{displayDate(detailQuery.data.createdAt)}</dd></div>
            </dl>
            <Button appearance="outline" onClick={() => { setEditor({ mode: "edit", record: detailQuery.data! }); setViewId(null); }}>
              <EditPencil01Icon aria-hidden focusable={false} />
              {t("actions.edit")}
            </Button>
          </div>
        ) : null}
      </Drawer>

      {editor && (
        <CourseTypeEditor
          busy={saving}
          editor={editor}
          onClose={() => setEditor(null)}
          onSave={save}
        />
      )}

      <Dialog
        okButtonProps={{ danger: true, loading: deleteMutation.isPending }}
        okText={t("confirmDelete")}
        onCancel={() => setDeleteTarget(null)}
        onOk={() => void remove()}
        open={Boolean(deleteTarget)}
        title={t("deleteTitle")}
      >
        <p>{t("deleteDescription", { name: deleteTarget?.name || "-" })}</p>
      </Dialog>
    </main>
  );
};

export default AdminCourseTypesPage;
