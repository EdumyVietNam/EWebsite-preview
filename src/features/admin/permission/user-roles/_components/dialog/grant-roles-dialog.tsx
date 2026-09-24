import { useState } from "react";
import { Avatar } from "antd";
import type { RoleResponse } from "@/entities/viewmodels/role-response";
import type { UserResponse } from "@/entities/viewmodels/user-response";
import { Button } from "@/shared/components/button/button";
import { AppCheckbox } from "@/shared/components/checkbox/app-checkbox";
import { Dialog, DialogActions } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import styles from "./role-dialog.module.scss";

interface GrantRolesDialogProps {
  busy: boolean;
  roles: RoleResponse[];
  user: UserResponse;
  onClose: () => void;
  onSubmit: (roleIds: string[]) => Promise<boolean>;
}

const displayNameOf = (user: UserResponse) =>
  user.fullName.trim() || user.userName || user.email;

const roleNameOf = (role: RoleResponse) => role.name?.trim() || role.id;

export const GrantRolesDialog = ({
  busy,
  roles,
  user,
  onClose,
  onSubmit,
}: GrantRolesDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminUserRoles,
  });
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const currentRoleIds = new Set(user.roles.map((role) => role.id));
  const availableRoles = roles.filter((role) => !currentRoleIds.has(role.id));
  const displayName = displayNameOf(user);

  const toggleRole = (roleId: string, checked: boolean) => {
    setSelectedRoleIds((current) =>
      checked
        ? [...current, roleId]
        : current.filter((id) => id !== roleId),
    );
  };

  const submit = async () => {
    if (!selectedRoleIds.length) return;
    if (await onSubmit(selectedRoleIds)) onClose();
  };

  return (
    <Dialog
      centered
      closable={!busy}
      footer={null}
      keyboard={!busy}
      maskClosable={!busy}
      onCancel={busy ? undefined : onClose}
      open
      title={t("grantDialog.title")}
      width={520}
    >
      <div className={styles.identity}>
        <Avatar className={styles.avatar} size={44} src={user.avatarUrl || undefined}>
          {displayName.charAt(0).toLocaleUpperCase()}
        </Avatar>
        <div>
          <strong>{displayName}</strong>
          <span>{user.email}</span>
        </div>
      </div>
      <p className={styles.description}>
        {t("grantDialog.description", { name: displayName })}
      </p>

      {availableRoles.length ? (
        <div className={styles.selectionList}>
          {availableRoles.map((role) => (
            <AppCheckbox
              checked={selectedRoleIds.includes(role.id)}
              className={styles.selectionOption}
              disabled={busy}
              key={role.id}
              onChange={(event) => toggleRole(role.id, event.target.checked)}
            >
              <span>{roleNameOf(role)}</span>
            </AppCheckbox>
          ))}
        </div>
      ) : (
        <p className={styles.empty}>{t("grantDialog.empty")}</p>
      )}

      <DialogActions>
        <Button disabled={busy} onClick={onClose}>
          {t("cancel")}
        </Button>
        <Button
          appearance="primary"
          disabled={!selectedRoleIds.length}
          loading={busy}
          onClick={() => void submit()}
        >
          {t("grantDialog.confirm")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
