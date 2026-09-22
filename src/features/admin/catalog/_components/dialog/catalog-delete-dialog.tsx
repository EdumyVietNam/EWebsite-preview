import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CircleWarningIcon } from "@/shared/icons";
import styles from "./catalog-delete-dialog.module.scss";

interface CatalogDeleteDialogProps {
  open: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const CatalogDeleteDialog = ({
  open,
  busy,
  onCancel,
  onConfirm,
}: CatalogDeleteDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminCatalog,
  });

  return (
    <Dialog
      cancelButtonProps={{ disabled: busy }}
      cancelText={t("cancel")}
      centered
      closable={!busy}
      keyboard={!busy}
      maskClosable={!busy}
      okButtonProps={{ danger: true, loading: busy }}
      okText={t("delete")}
      onCancel={busy ? undefined : onCancel}
      onOk={onConfirm}
      open={open}
      rootClassName={styles.confirmDialog}
      title={
        <span className={styles.title}>
          <CircleWarningIcon aria-hidden focusable={false} />
          {t("confirmTitle")}
        </span>
      }
      width="min(22rem, calc(100vw - 2rem), calc(100dvh - 2rem))"
    >
      <p className={styles.message}>{t("confirmDescription")}</p>
    </Dialog>
  );
};
