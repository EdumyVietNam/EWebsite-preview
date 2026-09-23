import { useState } from "react";
import { Avatar } from "antd";
import type { UserResponse } from "@/entities/viewmodels/user-response";
import { Button } from "@/shared/components/button/button";
import { Dialog, DialogActions } from "@/shared/components/dialog/dialog";
import { AppRadio } from "@/shared/components/radio/app-radio";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import styles from "./role-dialog.module.scss";

interface RevokeRoleDialogProps {
  busy: boolean;
  user: UserResponse;
  onClose: () => void;
  onSubmit: (roleId: string) => Promise<boolean>;
}

const displayNameOf = (user: UserResponse) =>
  user.fullName.trim() || user.userName || user.email;

export const RevokeRoleDialog = ({
  busy,
  user,
  onClose,
  onSubmit,
}: RevokeRoleDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminUserRoles,
  });
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const displayName = displayNameOf(user);

  const submit = async () => {
    if (!selectedRoleId) return;
    if (await onSubmit(selectedRoleId)) onClose();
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
      title={t("revokeDialog.title")}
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
        {t("revokeDialog.description", { name: displayName })}
      </p>

      {user.roles.length ? (
        <AppRadio.Group
          className={styles.selectionList}
          disabled={busy}
          onChange={(event) => setSelectedRoleId(String(event.target.value))}
          value={selectedRoleId}
        >
          {user.roles.map((role) => (
            <AppRadio
              className={styles.selectionOption}
              key={role.id}
              value={role.id}
            >
              <span>{role.name?.trim() || role.id}</span>
            </AppRadio>
          ))}
        </AppRadio.Group>
      ) : (
        <p className={styles.empty}>{t("revokeDialog.empty")}</p>
      )}

      <DialogActions>
        <Button disabled={busy} onClick={onClose}>
          {t("cancel")}
        </Button>
        <Button
          danger
          disabled={!selectedRoleId}
          loading={busy}
          onClick={() => void submit()}
          type="primary"
        >
          {t("revokeDialog.confirm")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
