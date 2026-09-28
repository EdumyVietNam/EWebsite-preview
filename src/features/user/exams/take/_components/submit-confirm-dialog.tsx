import type { FC } from "react";
import { Dialog } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { formatNumber } from "@/shared/lib/i18n/formatters";

interface SubmitConfirmDialogProps {
  open: boolean;
  answeredCount: number;
  total: number;
  submitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const SubmitConfirmDialog: FC<SubmitConfirmDialogProps> = ({
  open,
  answeredCount,
  total,
  submitting,
  onConfirm,
  onCancel,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.examTake,
  });
  const { language } = useLocaleRouter();

  return (
    <Dialog
      open={open}
      title={t("submitTitle")}
      okText={submitting ? t("submitting") : t("submitConfirm")}
      cancelText={t("submitCancel")}
      confirmLoading={submitting}
      okButtonProps={{ disabled: submitting }}
      onOk={onConfirm}
      onCancel={onCancel}
    >
      <p>
        {t("submitDescription", {
          answered: formatNumber(answeredCount, language),
          total: formatNumber(total, language),
        })}
      </p>
    </Dialog>
  );
};
