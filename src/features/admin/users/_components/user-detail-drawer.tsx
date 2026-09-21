import { Avatar } from "antd";
import type { UserResponse } from "@/entities/viewmodels";
import { Button, Drawer } from "@/shared/components";
import { Gender, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter, useTranslationCustom } from "@/shared/hooks";
import { EditPencil01Icon } from "@/shared/icons";
import { formatDate } from "@/shared/lib/i18n";
import styles from "./users.module.scss";

interface UserDetailDrawerProps {
  user: UserResponse | null;
  onClose: () => void;
  onEdit: (user: UserResponse) => void;
  canEdit: boolean;
}

export const displayValue = (value: string | number | null | undefined) =>
  value === null || value === undefined || String(value).trim() === ""
    ? "-"
    : String(value);

export const UserDetailDrawer = ({
  user,
  onClose,
  onEdit,
  canEdit,
}: UserDetailDrawerProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminUsers,
  });
  const { language } = useLocaleRouter();
  const displayDate = (value: string | null) =>
    value && !Number.isNaN(Date.parse(value))
      ? formatDate(value, language)
      : "-";
  const genderLabel = (value: UserResponse["gender"]) => {
    if (value === Gender.Male) return t("gender.male");
    if (value === Gender.Female) return t("gender.female");
    if (value === Gender.Other) return t("gender.other");
    return "-";
  };

  return (
    <Drawer onClose={onClose} open={user !== null} title={t("detailTitle")}>
      {user && (
        <div className={styles.detail}>
          <div className={styles.detailIdentity}>
            <Avatar
              className={styles.avatar}
              size={58}
              src={user.avatarUrl || undefined}
            >
              {user.fullName.trim().charAt(0).toUpperCase() ||
                user.email.charAt(0).toUpperCase()}
            </Avatar>
            <div>
              <strong>{displayValue(user.fullName)}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <p>{t("detailDescription")}</p>
          <dl>
            <div>
              <dt>{t("fields.id")}</dt>
              <dd>{user.id}</dd>
            </div>
            <div>
              <dt>{t("fields.userName")}</dt>
              <dd>{displayValue(user.userName)}</dd>
            </div>
            <div>
              <dt>{t("fields.email")}</dt>
              <dd>{displayValue(user.email)}</dd>
            </div>
            <div>
              <dt>{t("fields.status")}</dt>
              <dd>
                {t(
                  user.status === GeneralStatus.Active
                    ? "status.active"
                    : "status.inactive",
                )}
              </dd>
            </div>
            <div>
              <dt>{t("fields.roles")}</dt>
              <dd>
                {user.roles.length
                  ? user.roles.map((role) => role.name || role.id).join(", ")
                  : "-"}
              </dd>
            </div>
            <div>
              <dt>{t("fields.dateOfBirth")}</dt>
              <dd>{displayDate(user.dateOfBirth)}</dd>
            </div>
            <div>
              <dt>{t("fields.gender")}</dt>
              <dd>{genderLabel(user.gender)}</dd>
            </div>
            <div>
              <dt>{t("fields.address")}</dt>
              <dd>{displayValue(user.address)}</dd>
            </div>
            <div>
              <dt>{t("fields.provinceId")}</dt>
              <dd>{displayValue(user.provinceId)}</dd>
            </div>
            <div>
              <dt>{t("fields.occupationId")}</dt>
              <dd>{displayValue(user.occupationId)}</dd>
            </div>
            <div>
              <dt>{t("fields.googleLinked")}</dt>
              <dd>{user.googleId ? t("yes") : t("no")}</dd>
            </div>
          </dl>
          {canEdit && (
            <Button appearance="outline" onClick={() => onEdit(user)}>
              <EditPencil01Icon aria-hidden focusable={false} />
              {t("actions.edit")}
            </Button>
          )}
        </div>
      )}
    </Drawer>
  );
};
