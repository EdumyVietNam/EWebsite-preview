import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Avatar, Dropdown, Pagination } from "antd";
import { permissionMutationOptions, permissionQueryOptions } from "@/entities/queries/authen-module/permission.query";
import { userQueryOptions } from "@/entities/queries/authen-module/user.query";
import type { RoleResponse } from "@/entities/viewmodels/role-response";
import type { UserResponse } from "@/entities/viewmodels/user-response";
import { getApiError } from "@/shared/api/api-error";
import { AuthRole } from "@/shared/auth/types";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { Table, type TableProps } from "@/shared/components/table/table";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  CircleCheckIcon,
  CloseCircleIcon,
  MoreVerticalIcon,
  SearchMagnifyingGlassIcon,
  UserAddIcon,
  UserRemoveIcon,
} from "@/shared/icons";
import { formatNumber } from "@/shared/lib/i18n/formatters";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";
import { GrantRolesDialog } from "../_components/dialog/grant-roles-dialog";
import { RevokeRoleDialog } from "../_components/dialog/revoke-role-dialog";
import styles from "./user-roles.module.scss";

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

const displayNameOf = (user: UserResponse) =>
  user.fullName.trim() || user.userName || user.email;

const roleNameOf = (role: RoleResponse) => role.name?.trim() || role.id;

const AdminUserRolesPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminUserRoles,
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.currentUser);
  const canManage = useAuthStore((state) =>
    state.roles.includes(AuthRole.Admin),
  );
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [grantTarget, setGrantTarget] = useState<UserResponse | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<UserResponse | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(1);
      setKeyword(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const usersQuery = useQuery(
    userQueryOptions.pagination({
      pageNumber: page,
      pageSize: PAGE_SIZE,
      keyword: keyword || null,
    }),
  );
  const rolesQuery = useQuery(permissionQueryOptions.listRoles());
  const grantMutation = useMutation(
    permissionMutationOptions.grantRoles(queryClient),
  );
  const revokeMutation = useMutation(
    permissionMutationOptions.revokeRole(queryClient),
  );
  const records = usersQuery.data?.records ?? [];
  const roles = rolesQuery.data ?? [];
  const total = usersQuery.data?.totalRecords ?? 0;

  const grantRoles = async (userId: string, roleIds: string[]) => {
    try {
      await grantMutation.mutateAsync({ userId, payload: { roleIds } });
      toast.success(t("grantSuccess"));
      return true;
    } catch (error) {
      toast.error(getApiError(error).message);
      return false;
    }
  };

  const revokeRole = async (userId: string, roleId: string) => {
    try {
      await revokeMutation.mutateAsync({ userId, roleId });
      toast.success(t("revokeSuccess"));
      return true;
    } catch (error) {
      toast.error(getApiError(error).message);
      return false;
    }
  };

  const columns: NonNullable<TableProps<UserResponse>["columns"]> = [
    {
      title: t("columns.user"),
      key: "user",
      width: 250,
      render: (_, user) => {
        const displayName = displayNameOf(user);
        return (
          <div className={styles.userCell}>
            <Avatar
              className={styles.avatar}
              size={38}
              src={user.avatarUrl || undefined}
            >
              {displayName.charAt(0).toLocaleUpperCase()}
            </Avatar>
            <div className={styles.userText}>
              <strong title={displayName}>{displayName}</strong>
              <span title={user.email}>{user.email}</span>
            </div>
          </div>
        );
      },
    },
    ...roles.map((role) => ({
      title: roleNameOf(role),
      key: `role-${role.id}`,
      width: 112,
      align: "center" as const,
      render: (_: unknown, user: UserResponse) => {
        const assigned = user.roles.some((item) => item.id === role.id);
        return (
          <span
            aria-label={t(assigned ? "roleAssigned" : "roleNotAssigned", {
              role: roleNameOf(role),
            })}
            className={`${styles.roleMark} ${assigned ? styles.roleAssigned : styles.roleMissing}`}
            role="img"
          >
            {assigned ? (
              <CircleCheckIcon aria-hidden focusable={false} />
            ) : (
              <CloseCircleIcon aria-hidden focusable={false} />
            )}
          </span>
        );
      },
    })),
  ];

  if (canManage) {
    columns.push({
      title: t("columns.actions"),
      key: "actions",
      width: 76,
      align: "center",
      render: (_, user) => {
        const roleIds = new Set(user.roles.map((role) => role.id));
        const hasAvailableRole = roles.some((role) => !roleIds.has(role.id));
        const isCurrentUser = currentUser?.id === user.id;
        const displayName = displayNameOf(user);

        return (
          <Dropdown
            menu={{
              items: [
                {
                  key: "grant",
                  disabled: !hasAvailableRole,
                  icon: <UserAddIcon aria-hidden focusable={false} />,
                  label: t("actions.grant"),
                },
                {
                  key: "revoke",
                  danger: true,
                  disabled: !user.roles.length || isCurrentUser,
                  icon: <UserRemoveIcon aria-hidden focusable={false} />,
                  label: (
                    <span title={isCurrentUser ? t("actions.selfRevokeUnavailable") : undefined}>
                      {t("actions.revoke")}
                    </span>
                  ),
                },
              ],
              onClick: ({ key }) => {
                if (key === "grant" && hasAvailableRole) setGrantTarget(user);
                if (key === "revoke" && user.roles.length && !isCurrentUser) {
                  setRevokeTarget(user);
                }
              },
            }}
            placement="bottomRight"
            trigger={["click"]}
          >
            <Button
              appearance="icon"
              aria-label={t("actions.menu", { name: displayName })}
              className={styles.menuButton}
            >
              <MoreVerticalIcon aria-hidden focusable={false} />
            </Button>
          </Dropdown>
        );
      },
    });
  }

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

        {rolesQuery.isError && (
          <div className={styles.errorState}>
            <Alert message={t("loadRolesError")} showIcon type="error" />
            <Button onClick={() => void rolesQuery.refetch()}>{t("retry")}</Button>
          </div>
        )}
        {usersQuery.isError && (
          <div className={styles.errorState}>
            <Alert message={t("loadUsersError")} showIcon type="error" />
            <Button onClick={() => void usersQuery.refetch()}>{t("retry")}</Button>
          </div>
        )}

        <div className={styles.tableFrame}>
          <Table<UserResponse>
            columns={columns}
            dataSource={records}
            fillHeight
            loading={
              usersQuery.isPending ||
              usersQuery.isFetching ||
              rolesQuery.isPending ||
              rolesQuery.isFetching
            }
            locale={{ emptyText: t("empty") }}
            pagination={false}
            rowKey="id"
            scroll={{ x: "max-content" }}
            tableLayout="fixed"
          />
          <Pagination
            className={styles.pagination}
            current={page}
            hideOnSinglePage={false}
            onChange={setPage}
            pageSize={PAGE_SIZE}
            showTotal={(count) =>
              t("total", { total: formatNumber(count, language) })
            }
            total={total}
          />
        </div>
      </section>

      {grantTarget && (
        <GrantRolesDialog
          busy={grantMutation.isPending}
          onClose={() => setGrantTarget(null)}
          onSubmit={(roleIds) => grantRoles(grantTarget.id, roleIds)}
          roles={roles}
          user={grantTarget}
        />
      )}
      {revokeTarget && (
        <RevokeRoleDialog
          busy={revokeMutation.isPending}
          onClose={() => setRevokeTarget(null)}
          onSubmit={(roleId) => revokeRole(revokeTarget.id, roleId)}
          user={revokeTarget}
        />
      )}
    </main>
  );
};

export default AdminUserRolesPage;
