import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Avatar, Dropdown } from "antd";
import { authMutationOptions } from "@/entities/queries/authen-module/auth.query";
import {
  userMutationOptions,
  userQueryOptions,
} from "@/entities/queries/authen-module/user.query";
import type { RegisterRequest } from "@/entities/dtos/register-request";
import type { UpdateUserRequest } from "@/entities/dtos/update-user-request";
import type { UserResponse } from "@/entities/viewmodels/user-response";
import { getApiError } from "@/shared/api/api-error";
import { AuthRole } from "@/shared/auth/types";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppPagination } from "@/shared/components/pagination/app-pagination";
import { Table, type TableProps } from "@/shared/components/table/table";
import { GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  EditPencil01Icon,
  FileSearchIcon,
  MoreVerticalIcon,
  SearchMagnifyingGlassIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import { useAuthStore } from "@/shared/stores/auth";
import { displayValue } from "../_components/display-value";
import { UserDetailDrawer } from "../_components/user-detail-drawer";
import {
  UserEditorDialog,
  type UserEditorState,
} from "../_components/user-editor-dialog";
import styles from "../_components/users.module.scss";

const PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;
const SEARCH_DEBOUNCE_MS = 350;

const AdminUsersPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminUsers,
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const canManage = useAuthStore((state) =>
    state.roles.includes(AuthRole.Admin),
  );
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [viewUser, setViewUser] = useState<UserResponse | null>(null);
  const [editor, setEditor] = useState<UserEditorState | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(PAGINATION_CONFIG.initialPage);
      setKeyword(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const listQuery = useQuery(
    userQueryOptions.pagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const createMutation = useMutation(
    authMutationOptions.createAccount(queryClient),
  );
  const updateMutation = useMutation(userMutationOptions.update(queryClient));
  const records = listQuery.data?.records ?? [];
  const total = listQuery.data?.totalRecords ?? 0;
  const saving = createMutation.isPending || updateMutation.isPending;

  const create = async (payload: RegisterRequest) => {
    try {
      await createMutation.mutateAsync(payload);
      setPage(PAGINATION_CONFIG.initialPage);
      setSearchInput(payload.email);
      toast.success(t("created"));
      return true;
    } catch (error) {
      toast.error(getApiError(error).message);
      return false;
    }
  };

  const update = async (userId: string, payload: UpdateUserRequest) => {
    try {
      await updateMutation.mutateAsync({ userId, payload });
      toast.success(t("updated"));
      return true;
    } catch (error) {
      toast.error(getApiError(error).message);
      return false;
    }
  };

  const columns: TableProps<UserResponse>["columns"] = [
    {
      title: t("columns.ordinal"),
      key: "ordinal",
      width: 35,
      align: "center",
      responsive: ["sm"],
      render: (_, __, index) => (page - 1) * PAGE_SIZE + index + 1,
    },
    {
      title: t("columns.user"),
      key: "user",
      width: 180,
      render: (_, user) => (
        <div className={styles.userCell}>
          <Avatar
            className={styles.avatar}
            size={38}
            src={user.avatarUrl || undefined}
          >
            {user.fullName.trim().charAt(0).toUpperCase() ||
              user.email.charAt(0).toUpperCase()}
          </Avatar>
          <div className={styles.userText}>
            <strong title={user.fullName}>
              {user.fullName.trim() || user.userName || "-"}
            </strong>
            <span title={user.userName}>@{user.userName || "-"}</span>
          </div>
        </div>
      ),
    },
    {
      title: t("columns.email"),
      dataIndex: "email",
      key: "email",
      width: 200,
      responsive: ["xl"],
      render: (value: string) => (
        <span className={styles.ellipsis} title={value}>
          {value || "-"}
        </span>
      ),
    },
    {
      title: t("columns.roles"),
      key: "roles",
      width: 150,
      responsive: ["xxl"],
      render: (_, user) => (
        <span
          className={styles.ellipsis}
          title={user.roles.map((role) => role.name || role.id).join(", ")}
        >
          {user.roles.length
            ? user.roles.map((role) => role.name || role.id).join(", ")
            : "-"}
        </span>
      ),
    },
    {
      title: t("fields.address"),
      key: "address",
      width: 130,
      responsive: ["xxl"],
      render: (_, user) => displayValue(user.address),
    },
    {
      title: t("fields.googleLinked"),
      key: "links",
      width: 80,
      align: "center",
      responsive: ["xxl"],
      render: (_, user) => (user.googleId ? t("yes") : t("no")),
    },
    {
      title: t("columns.status"),
      key: "status",
      width: 80,
      align: "center",
      responsive: ["lg"],
      render: (_, user) => (
        <span
          className={
            user.status === GeneralStatus.Active
              ? styles.activeBadge
              : styles.inactiveBadge
          }
        >
          {t(
            user.status === GeneralStatus.Active
              ? "status.active"
              : "status.inactive",
          )}
        </span>
      ),
    },
    {
      title: "",
      key: "actions",
      width: 66,
      align: "center",
      render: (_, user) => (
        <Dropdown
          menu={{
            items: [
              {
                key: "view",
                label: t("actions.view"),
                icon: <FileSearchIcon aria-hidden focusable={false} />,
              },
              ...(canManage
                ? [
                    {
                      key: "edit",
                      label: t("actions.edit"),
                      icon: <EditPencil01Icon aria-hidden focusable={false} />,
                    },
                  ]
                : []),
            ],
            onClick: ({ key }) => {
              if (key === "view") setViewUser(user);
              if (key === "edit") setEditor({ mode: "edit", record: user });
            },
          }}
          placement="bottomRight"
          trigger={["click"]}
        >
          <Button
            appearance="icon"
            aria-label={t("actions.menu", {
              name: user.fullName || user.email,
            })}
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
        <p>{t(canManage ? "description" : "readOnlyDescription")}</p>
      </header>
      <section aria-label={t("title")} className={styles.panel}>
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
            {canManage && (
              <Button
                appearance="primary"
                onClick={() => setEditor({ mode: "create" })}
              >
                {t("add")}
              </Button>
            )}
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
          <Table<UserResponse>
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
            onChange={setPage}
            pageSize={PAGE_SIZE}
            total={total}
          />
        </div>
      </section>
      <UserDetailDrawer
        canEdit={canManage}
        onClose={() => setViewUser(null)}
        onEdit={(user) => {
          setEditor({ mode: "edit", record: user });
          setViewUser(null);
        }}
        user={viewUser}
      />
      {editor && (
        <UserEditorDialog
          busy={saving}
          editor={editor}
          onClose={() => setEditor(null)}
          onCreate={create}
          onUpdate={update}
        />
      )}
    </main>
  );
};

export default AdminUsersPage;
