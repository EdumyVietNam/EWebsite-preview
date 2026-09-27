import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { Link, Navigate } from "react-router-dom";
import { catInstructorApplicationRequirementQueryOptions } from "@/entities/queries/system-module/cat-instructor-application-requirement.query";
import {
  instructorRequestMutationOptions,
  instructorRequestQueryOptions,
} from "@/entities/queries/system-module/instructor-request.query";
import { profileQueryOptions } from "@/entities/queries/system-module/profile.query";
import { ProfileCollectionLayout } from "@/features/user/_components/collection/profile-collection-layout";
import { getApiError } from "@/shared/api/api-error";
import { AuthRole } from "@/shared/auth/types";
import { hasRole } from "@/shared/auth/authorization";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Dialog } from "@/shared/components/dialog/dialog";
import { GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  CheckIcon,
  ClockIcon,
  FileDocumentIcon,
  UserCircleIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { useAuthStore } from "@/shared/stores/auth";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./instructor-application.module.scss";

const ProfileInstructorApplicationPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileInstructorApplication,
  });
  const { buildPath, language } = useLocaleRouter();
  const currentUser = useAuthStore((state) => state.currentUser);
  const roles = useAuthStore((state) => state.roles);
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const requestsQuery = useQuery(
    instructorRequestQueryOptions.getMyGroupedByStatus(),
  );
  const documentsQuery = useQuery(profileQueryOptions.getMyDocuments());
  const requirementsQuery = useQuery(
    catInstructorApplicationRequirementQueryOptions.getActive(),
  );
  const createMutation = useMutation(
    instructorRequestMutationOptions.create(queryClient),
  );
  const groups = requestsQuery.data;
  const requests = [
    ...(groups?.pending ?? []),
    ...(groups?.approved ?? []),
    ...(groups?.denied ?? []),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const hasOpenRequest = Boolean(
    groups?.pending.length || groups?.approved.length,
  );
  const reachedLimit = requests.length >= 3;
  const canSubmit = Boolean(
    currentUser && groups && !hasOpenRequest && !reachedLimit,
  );
  const profileReady = Boolean(
    currentUser?.fullName.trim() &&
    currentUser.dateOfBirth &&
    currentUser.gender != null &&
    currentUser.address?.trim() &&
    currentUser.provinceId != null &&
    currentUser.occupationId != null &&
    currentUser.levelId != null,
  );
  const activeRequirements =
    requirementsQuery.data?.filter(
      (requirement) => requirement.status === GeneralStatus.Active,
    ) ?? [];
  const requiredIds = new Set(
    activeRequirements.map((requirement) => requirement.id),
  );
  const documentCount = new Set(
    documentsQuery.data
      ?.filter(
        (document) =>
          document.status === GeneralStatus.Active &&
          requiredIds.has(document.applicationTypeId),
      )
      .map((document) => document.applicationTypeId) ?? [],
  ).size;

  const submitRequest = async () => {
    if (!canSubmit || !currentUser) return;

    try {
      await createMutation.mutateAsync({
        name: t("recordName", {
          name: currentUser.fullName || currentUser.userName,
        }).slice(0, 255),
        description: t("recordDescription"),
      });
      setConfirmOpen(false);
      toast.success(t("submitted"));
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  if (hasRole(roles, AuthRole.Instructor)) {
    return <Navigate replace to={buildPath("/instructor-panel")} />;
  }

  return (
    <ProfileCollectionLayout
      title={t("title")}
      description={t("description")}
      headingAction={
        <a className={styles.statusLink} href="#instructor-request-status">
          {t("viewStatus")}
        </a>
      }
    >
      <section
        aria-labelledby="application-check-title"
        className={styles.card}
      >
        <h2 id="application-check-title">{t("checkTitle")}</h2>
        <p className={styles.lead}>{t("checkDescription")}</p>

        <div className={styles.checkRow}>
          <span aria-hidden="true" className={styles.rowIcon}>
            <UserCircleIcon focusable={false} />
          </span>
          <div className={styles.rowContent}>
            <strong>{t("profileTitle")}</strong>
            <p>{t("profileDescription")}</p>
          </div>
          <span
            className={profileReady ? styles.readyBadge : styles.needsBadge}
          >
            {profileReady ? t("profileReady") : t("profileNeedsWork")}
          </span>
          <Link
            className={styles.rowLink}
            to={buildPath("/profile/information")}
          >
            {t("viewProfile")}
          </Link>
        </div>

        <div className={styles.checkRow}>
          <span aria-hidden="true" className={styles.rowIcon}>
            <FileDocumentIcon focusable={false} />
          </span>
          <div className={styles.rowContent}>
            <strong>{t("documentsTitle")}</strong>
            <p>{t("documentsDescription")}</p>
          </div>
          <span className={styles.documentCount}>
            {documentsQuery.isPending || requirementsQuery.isPending
              ? t("checking")
              : documentsQuery.isError || requirementsQuery.isError
                ? t("documentsUnknown")
                : t("documentsProgress", {
                    completed: formatNumber(documentCount, language),
                    total: formatNumber(activeRequirements.length, language),
                  })}
          </span>
          <Link className={styles.rowLink} to={buildPath("/profile/documents")}>
            {t("viewDocuments")}
          </Link>
        </div>
        {(documentsQuery.isError || requirementsQuery.isError) && (
          <ApiErrorState
            compact
            title={t("documentsUnknown")}
            error={documentsQuery.error ?? requirementsQuery.error}
            isRetrying={documentsQuery.isFetching || requirementsQuery.isFetching}
            onRetry={() => {
              if (documentsQuery.isError) void documentsQuery.refetch();
              if (requirementsQuery.isError) void requirementsQuery.refetch();
            }}
          />
        )}
        <p className={styles.advisory}>{t("checkNote")}</p>
      </section>

      <section
        aria-labelledby="application-submit-title"
        className={`${styles.card} ${styles.requestCard}`}
      >
        <div className={styles.requestHeader}>
          <span aria-hidden="true" className={styles.requestIcon}>
            <CheckIcon focusable={false} />
          </span>
          <div>
            <h2 id="application-submit-title">{t("requestTitle")}</h2>
            <p className={styles.lead}>{t("requestDescription")}</p>
          </div>
        </div>

        {requestsQuery.isPending ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : requestsQuery.isError ? (
          <ApiErrorState compact title={t("statusError")} error={requestsQuery.error} isRetrying={requestsQuery.isFetching} onRetry={() => void requestsQuery.refetch()} />
        ) : (
          <>
            {hasOpenRequest && (
              <p className={styles.notice}>
                {t(
                  groups?.approved.length
                    ? "alreadyApproved"
                    : "alreadyPending",
                )}
              </p>
            )}
            {reachedLimit && !hasOpenRequest && (
              <p className={styles.notice}>{t("limitReached")}</p>
            )}
            <div className={styles.actions}>
              <Link className={styles.backLink} to={buildPath("/profile")}>
                {t("backToProfile")}
              </Link>
              <Button
                appearance="primary"
                disabled={!canSubmit}
                loading={createMutation.isPending}
                onClick={() => setConfirmOpen(true)}
              >
                {t("submit")}
              </Button>
            </div>
          </>
        )}
      </section>

      <section
        aria-labelledby="instructor-request-status"
        className={styles.card}
      >
        <h2 id="instructor-request-status">{t("statusTitle")}</h2>
        <p className={styles.lead}>{t("statusDescription")}</p>
        {requestsQuery.isPending ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : requestsQuery.isError ? (
          <p className={styles.muted}>{t("statusError")}</p>
        ) : requests.length === 0 ? (
          <p className={styles.muted}>{t("noRequests")}</p>
        ) : (
          <ul className={styles.statusList}>
            {requests.map((request) => (
              <li className={styles.statusItem} key={request.id}>
                <span aria-hidden="true" className={styles.statusIcon}>
                  <ClockIcon focusable={false} />
                </span>
                <div className={styles.statusContent}>
                  <strong>{request.name || t("fallbackRequestName")}</strong>
                  <span>
                    {t("submittedOn", {
                      date: formatDate(request.createdAt, language),
                    })}
                  </span>
                  {request.requestStatus === 2 && request.note && (
                    <p>{t("reviewNote", { note: request.note })}</p>
                  )}
                </div>
                <span
                  className={
                    request.requestStatus === 1
                      ? styles.readyBadge
                      : request.requestStatus === 2
                        ? styles.deniedBadge
                        : styles.pendingBadge
                  }
                >
                  {t(
                    request.requestStatus === 1
                      ? "approved"
                      : request.requestStatus === 2
                        ? "denied"
                        : "pending",
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog
        open={confirmOpen}
        title={t("confirmTitle")}
        okText={t("submit")}
        okButtonProps={{ loading: createMutation.isPending }}
        onCancel={() => setConfirmOpen(false)}
        onOk={() => void submitRequest()}
      >
        <p>{t("confirmDescription")}</p>
      </Dialog>
    </ProfileCollectionLayout>
  );
};

export default ProfileInstructorApplicationPage;
