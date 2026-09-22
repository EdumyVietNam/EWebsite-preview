import type { InstructorRequestPaginationResponse } from "@/entities/viewmodels/instructor-request-response";
import { Button } from "@/shared/components/button/button";
import { Dialog, DialogActions } from "@/shared/components/dialog/dialog";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CircleCheckIcon, CircleWarningIcon } from "@/shared/icons";
import type { InstructorRequestDecision } from "../request-status";
import styles from "./instructor-request-decision-dialog.module.scss";

interface InstructorRequestDecisionDialogProps {
  busy: boolean;
  decision: InstructorRequestDecision;
  request: InstructorRequestPaginationResponse;
  onCancel: () => void;
  onConfirm: () => void;
}

const applicantNameOf = (request: InstructorRequestPaginationResponse) =>
  request.user?.fullName?.trim() ||
  request.userFullName?.trim() ||
  request.user?.email?.trim() ||
  request.userEmail?.trim() ||
  request.userId;

export const InstructorRequestDecisionDialog = ({
  busy,
  decision,
  request,
  onCancel,
  onConfirm,
}: InstructorRequestDecisionDialogProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminInstructorRequests,
  });
  const approving = decision === "approve";
  const applicantName = applicantNameOf(request);

  return (
    <Dialog
      centered
      closable={!busy}
      footer={null}
      keyboard={!busy}
      maskClosable={!busy}
      onCancel={busy ? undefined : onCancel}
      open
      title={
        <span className={`${styles.title} ${approving ? styles.approve : styles.reject}`}>
          {approving ? (
            <CircleCheckIcon aria-hidden focusable={false} />
          ) : (
            <CircleWarningIcon aria-hidden focusable={false} />
          )}
          {t(`decision.${decision}.title`)}
        </span>
      }
      width={480}
    >
      <p className={styles.message}>
        {t(`decision.${decision}.description`, { name: applicantName })}
      </p>
      <p className={styles.note}>{t(`decision.${decision}.note`)}</p>
      <DialogActions>
        <Button disabled={busy} onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button
          appearance={approving ? "primary" : undefined}
          danger={!approving}
          loading={busy}
          onClick={onConfirm}
          type={approving ? undefined : "primary"}
        >
          {t(`decision.${decision}.confirm`)}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
