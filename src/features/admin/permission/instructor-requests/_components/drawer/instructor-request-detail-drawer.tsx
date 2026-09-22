import { Avatar } from "antd";
import type { InstructorRequestPaginationResponse } from "@/entities/viewmodels/instructor-request-response";
import { Button } from "@/shared/components/button/button";
import { Drawer } from "@/shared/components/drawer/drawer";
import { Gender, GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CheckIcon, CloseCircleIcon } from "@/shared/icons";
import { formatDate } from "@/shared/lib/i18n/formatters";
import { InstructorDocumentPreview } from "../document/instructor-document-preview";
import {
  InstructorRequestStatus,
  type InstructorRequestDecision,
} from "../request-status";
import { InstructorRequestStatusBadge } from "../status/instructor-request-status-badge";
import styles from "./instructor-request-detail-drawer.module.scss";

interface InstructorRequestDetailDrawerProps {
  busy: boolean;
  request: InstructorRequestPaginationResponse | null;
  onClose: () => void;
  onDecision: (decision: InstructorRequestDecision) => void;
}

const valueOrDash = (value: string | null | undefined) => value?.trim() || "-";

export const InstructorRequestDetailDrawer = ({
  busy,
  request,
  onClose,
  onDecision,
}: InstructorRequestDetailDrawerProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminInstructorRequests,
  });
  const { language } = useLocaleRouter();
  const user = request?.user;
  const applicantName =
    user?.fullName?.trim() ||
    request?.userFullName?.trim() ||
    user?.email?.trim() ||
    request?.userEmail?.trim() ||
    request?.userId ||
    "-";
  const applicantEmail = user?.email || request?.userEmail;
  const pending = request?.requestStatus === InstructorRequestStatus.Pending;
  const displayDate = (value: string | null | undefined) =>
    value && !Number.isNaN(Date.parse(value)) ? formatDate(value, language) : "-";
  const gender = user?.gender ?? request?.userGender;
  const genderLabel =
    gender === Gender.Male
      ? t("gender.male")
      : gender === Gender.Female
        ? t("gender.female")
        : gender === Gender.Other
          ? t("gender.other")
          : "-";

  return (
    <Drawer
      footer={
        request && pending ? (
          <div className={styles.footerActions}>
            <Button
              danger
              disabled={busy}
              onClick={() => onDecision("reject")}
            >
              <CloseCircleIcon aria-hidden focusable={false} />
              {t("actions.reject")}
            </Button>
            <Button
              appearance="primary"
              disabled={busy}
              onClick={() => onDecision("approve")}
            >
              <CheckIcon aria-hidden focusable={false} />
              {t("actions.approve")}
            </Button>
          </div>
        ) : undefined
      }
      onClose={busy ? undefined : onClose}
      open={request !== null}
      title={t("detail.title")}
      width="min(46rem, 100vw)"
    >
      {request && (
        <div className={styles.detail}>
          <div className={styles.identity}>
            <Avatar
              className={styles.avatar}
              size={56}
              src={user?.avatarUrl || request.userAvatarUrl || undefined}
            >
              {applicantName.charAt(0).toLocaleUpperCase()}
            </Avatar>
            <div className={styles.identityCopy}>
              <strong>{applicantName}</strong>
              <span>{valueOrDash(applicantEmail)}</span>
            </div>
            <InstructorRequestStatusBadge status={request.requestStatus} />
          </div>

          <section className={styles.section}>
            <h3>{t("detail.application")}</h3>
            <dl className={styles.dataGrid}>
              <div><dt>{t("fields.code")}</dt><dd>{valueOrDash(request.code)}</dd></div>
              <div><dt>{t("fields.name")}</dt><dd>{valueOrDash(request.name)}</dd></div>
              <div className={styles.fullRow}><dt>{t("fields.description")}</dt><dd>{valueOrDash(request.description)}</dd></div>
              <div className={styles.fullRow}><dt>{t("fields.note")}</dt><dd>{valueOrDash(request.note)}</dd></div>
              <div><dt>{t("fields.createdAt")}</dt><dd>{displayDate(request.createdAt)}</dd></div>
              <div><dt>{t("fields.updatedAt")}</dt><dd>{displayDate(request.updatedAt)}</dd></div>
            </dl>
          </section>

          <section className={styles.section}>
            <h3>{t("detail.profile")}</h3>
            <dl className={styles.dataGrid}>
              <div><dt>{t("fields.fullName")}</dt><dd>{applicantName}</dd></div>
              <div><dt>{t("fields.email")}</dt><dd>{valueOrDash(applicantEmail)}</dd></div>
              <div><dt>{t("fields.phone")}</dt><dd>{valueOrDash(user?.phoneNumber || request.userPhoneNumber)}</dd></div>
              <div><dt>{t("fields.dateOfBirth")}</dt><dd>{displayDate(user?.dateOfBirth || request.userDateOfBirth)}</dd></div>
              <div><dt>{t("fields.gender")}</dt><dd>{genderLabel}</dd></div>
              <div><dt>{t("fields.accountStatus")}</dt><dd>{user ? t(user.status === GeneralStatus.Active ? "account.active" : "account.inactive") : "-"}</dd></div>
              <div><dt>{t("fields.province")}</dt><dd>{valueOrDash(user?.province?.name)}</dd></div>
              <div><dt>{t("fields.occupation")}</dt><dd>{valueOrDash(user?.occupation?.name)}</dd></div>
              <div><dt>{t("fields.level")}</dt><dd>{valueOrDash(user?.level?.name)}</dd></div>
              <div><dt>{t("fields.lastLogin")}</dt><dd>{displayDate(user?.lastLoginAt)}</dd></div>
              <div className={styles.fullRow}><dt>{t("fields.address")}</dt><dd>{valueOrDash(user?.address || request.userAddress)}</dd></div>
            </dl>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <h3>{t("detail.documents")}</h3>
              <span>{t("documents.count", { count: user?.documents.length ?? 0 })}</span>
            </div>
            {user?.documents.length ? (
              <ul className={styles.documents}>
                {user.documents.map((document) => (
                  <InstructorDocumentPreview document={document} key={document.id} />
                ))}
              </ul>
            ) : (
              <p className={styles.emptyDocuments}>{t("documents.empty")}</p>
            )}
          </section>
        </div>
      )}
    </Drawer>
  );
};
