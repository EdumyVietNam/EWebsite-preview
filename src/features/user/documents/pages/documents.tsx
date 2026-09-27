import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "antd";
import { catInstructorApplicationRequirementQueryOptions } from "@/entities/queries/system-module/cat-instructor-application-requirement.query";
import { profileMutationOptions, profileQueryOptions } from "@/entities/queries/system-module/profile.query";
import { systemJobQueryOptions } from "@/entities/queries/system-module/job.query";
import type { InstructorApplicationRequirementResponse } from "@/entities/viewmodels/instructor-application-requirement-response";
import type { UserDocumentResponse } from "@/entities/viewmodels/user-document-response";
import { ProfileCollectionLayout } from "@/features/user/_components/collection/profile-collection-layout";
import { ProfileEmptyState } from "@/features/user/_components/feedback/profile-empty-state";
import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { ApiErrorState } from "@/shared/components/api-error-state/api-error-state";
import { Dialog } from "@/shared/components/dialog/dialog";
import { GeneralStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  CloudUploadIcon,
  FileCheckIcon,
  FileDocumentIcon,
  TrashEmptyIcon,
} from "@/shared/icons";
import { formatDate, formatNumber } from "@/shared/lib/i18n/formatters";
import { toast } from "@/shared/ui/toast/toast-store";
import styles from "./documents.module.scss";

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const UPLOAD_WAIT_MS = 5 * 60_000;
const allowedMimeByExtension: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  bmp: "image/bmp",
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

interface PendingUpload {
  requirementId: number;
  jobId: string;
  startedAt: number;
}

interface RequirementCardProps {
  requirement: InstructorApplicationRequirementResponse;
  document: UserDocumentResponse | null;
  busy: boolean;
  processing: boolean;
  onUpload: (requirementId: number, file: File) => void;
  onDelete: (document: UserDocumentResponse) => void;
}

const RequirementCard = ({
  requirement,
  document,
  busy,
  processing,
  onUpload,
  onDelete,
}: RequirementCardProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileDocuments,
  });
  const { language } = useLocaleRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <article className={styles.card}>
      <div className={styles.cardHeading}>
        <span aria-hidden="true" className={styles.cardIcon}>
          {document ? (
            <FileCheckIcon focusable={false} />
          ) : (
            <FileDocumentIcon focusable={false} />
          )}
        </span>
        <div className={styles.cardTitle}>
          <h2>{requirement.name}</h2>
          <p>{requirement.description || t("defaultDescription")}</p>
        </div>
        <span className={document ? styles.completeBadge : styles.missingBadge}>
          {processing
            ? t("processing")
            : document
              ? t("uploaded")
              : t("missing")}
        </span>
      </div>

      {document ? (
        <div className={styles.fileDetails}>
          <FileDocumentIcon aria-hidden focusable={false} />
          <div>
            <strong title={document.fileName || undefined}>
              {document.fileName || t("unnamedFile")}
            </strong>
            <span>
              {t("uploadedOn", {
                date: formatDate(document.uploadedAt, language),
              })}
            </span>
          </div>
        </div>
      ) : (
        <div className={styles.noFile}>{t("noFile")}</div>
      )}

      <div className={styles.cardActions}>
        <input
          accept=".jpg,.jpeg,.png,.webp,.bmp,.pdf,.doc,.docx"
          aria-label={t("chooseFileFor", { name: requirement.name })}
          className={styles.fileInput}
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onUpload(requirement.id, file);
          }}
          ref={inputRef}
          type="file"
        />
        <Button
          appearance={document ? "outline" : "primary"}
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {document ? t("replace") : t("upload")}
        </Button>
        {document?.fileViewUrl &&
          /^https?:\/\//i.test(document.fileViewUrl) && (
            <a
              className={styles.viewLink}
              href={document.fileViewUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t("viewFile")}
            </a>
          )}
        {document && (
          <Button
            aria-label={t("deleteFileFor", { name: requirement.name })}
            className={styles.deleteButton}
            disabled={busy}
            onClick={() => onDelete(document)}
            title={t("delete")}
          >
            <TrashEmptyIcon aria-hidden focusable={false} />
          </Button>
        )}
      </div>
    </article>
  );
};

const ProfileDocumentsPage = () => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.profileDocuments,
  });
  const { language } = useLocaleRouter();
  const queryClient = useQueryClient();
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<UserDocumentResponse | null>(
    null,
  );
  const requirementsQuery = useQuery(
    catInstructorApplicationRequirementQueryOptions.getActive(),
  );
  const documentsQuery = useQuery(profileQueryOptions.getMyDocuments());
  const jobProgressQuery = useQuery(
    systemJobQueryOptions.trackingProgress(pendingUpload?.jobId ?? ""),
  );
  const uploadMutation = useMutation(
    profileMutationOptions.uploadDocument(queryClient),
  );
  const deleteMutation = useMutation(
    profileMutationOptions.deleteDocument(queryClient),
  );

  const requirements = requirementsQuery.data ?? [];
  const documents = documentsQuery.data ?? [];
  const activeRequirements = requirements.filter(
    (item) => item.status === GeneralStatus.Active,
  );
  const activeIds = new Set(activeRequirements.map((item) => item.id));
  const currentByRequirement = new Map<number, UserDocumentResponse>();
  for (const document of documents) {
    if (
      document.status !== GeneralStatus.Active ||
      !activeIds.has(document.applicationTypeId)
    )
      continue;
    const current = currentByRequirement.get(document.applicationTypeId);
    if (
      !current ||
      new Date(document.uploadedAt).getTime() >
        new Date(current.uploadedAt).getTime()
    ) {
      currentByRequirement.set(document.applicationTypeId, document);
    }
  }
  const historicalDocuments = documents.filter(
    (document) =>
      document.status === GeneralStatus.Active &&
      currentByRequirement.get(document.applicationTypeId)?.id !== document.id,
  );

  useEffect(() => {
    if (!pendingUpload) return;
    const progress = jobProgressQuery.data;
    if (progress?.jobId !== pendingUpload.jobId) return;
    if (progress.status === "Completed") {
      window.location.reload();
      return;
    }
    if (progress.status !== "Failed") return;
    const timeout = window.setTimeout(() => {
      setPendingUpload(null);
      toast.error(progress.error?.trim() || t("trackingFailed"));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [jobProgressQuery.data, pendingUpload, t]);

  useEffect(() => {
    if (!pendingUpload) return;
    const timeout = window.setTimeout(
      () => {
        setPendingUpload(null);
        toast.error(t("uploadStillProcessing"));
      },
      Math.max(0, UPLOAD_WAIT_MS - (Date.now() - pendingUpload.startedAt)),
    );
    return () => window.clearTimeout(timeout);
  }, [pendingUpload, t]);

  const upload = async (requirementId: number, file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!file.size || allowedMimeByExtension[extension] !== file.type) {
      toast.error(t("invalidFile"));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error(t("fileTooLarge"));
      return;
    }
    if (uploadMutation.isPending || pendingUpload) return;

    try {
      const response = await uploadMutation.mutateAsync({
        file,
        applicationTypeId: requirementId,
      });
      if (!response.jobId?.trim()) {
        toast.error(t("trackingFailed"));
        return;
      }
      setPendingUpload({
        requirementId,
        jobId: response.jobId,
        startedAt: Date.now(),
      });
      toast.success(t("uploadQueued"));
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  const deleteDocument = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success(t("deleted"));
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  };

  const isLoading = requirementsQuery.isPending || documentsQuery.isPending;
  const isError = requirementsQuery.isError || documentsQuery.isError;
  const busy =
    uploadMutation.isPending ||
    deleteMutation.isPending ||
    Boolean(pendingUpload);

  return (
    <ProfileCollectionLayout
      title={t("title")}
      description={t("description")}
    >
      {isLoading ? (
        <div
          aria-busy="true"
          aria-label={t("loading")}
          className={styles.loading}
        >
          <Skeleton active paragraph={{ rows: 5 }} />
        </div>
      ) : isError ? (
        <ApiErrorState
          title={t("loadError")}
          error={requirementsQuery.error ?? documentsQuery.error}
          isRetrying={requirementsQuery.isFetching || documentsQuery.isFetching}
          onRetry={() => {
            if (requirementsQuery.isError) void requirementsQuery.refetch();
            if (documentsQuery.isError) void documentsQuery.refetch();
          }}
        />
      ) : (
        <>
          <div className={styles.summary}>
            <span aria-hidden="true" className={styles.summaryIcon}>
              <CloudUploadIcon focusable={false} />
            </span>
            <div>
              <strong>
                {t("progress", {
                  completed: formatNumber(currentByRequirement.size, language),
                  total: formatNumber(activeRequirements.length, language),
                })}
              </strong>
              <p>{t("formats")}</p>
            </div>
          </div>

          {activeRequirements.length === 0 ? (
            <ProfileEmptyState kind="exams" message={t("noRequirements")} />
          ) : (
            <div className={styles.grid}>
              {activeRequirements.map((requirement) => (
                <RequirementCard
                  busy={busy}
                  document={currentByRequirement.get(requirement.id) ?? null}
                  key={requirement.id}
                  onDelete={setDeleteTarget}
                  onUpload={(id, file) => void upload(id, file)}
                  processing={pendingUpload?.requirementId === requirement.id}
                  requirement={requirement}
                />
              ))}
            </div>
          )}

          {historicalDocuments.length > 0 && (
            <section className={styles.history}>
              <h2>{t("historyTitle")}</h2>
              <p>{t("historyDescription")}</p>
              <ul>
                {historicalDocuments.map((document) => (
                  <li key={document.id}>
                    <FileDocumentIcon aria-hidden focusable={false} />
                    <span>{document.fileName || t("unnamedFile")}</span>
                    {document.fileViewUrl &&
                      /^https?:\/\//i.test(document.fileViewUrl) && (
                        <a
                          href={document.fileViewUrl}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {t("viewFile")}
                        </a>
                      )}
                    <Button
                      disabled={busy}
                      onClick={() => setDeleteTarget(document)}
                    >
                      {t("delete")}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        title={t("confirmDeleteTitle")}
        okText={t("delete")}
        okButtonProps={{ danger: true, loading: deleteMutation.isPending }}
        onCancel={() => setDeleteTarget(null)}
        onOk={() => void deleteDocument()}
      >
        <p>
          {t("confirmDeleteDescription", {
            name: deleteTarget?.fileName || t("unnamedFile"),
          })}
        </p>
      </Dialog>
    </ProfileCollectionLayout>
  );
};

export default ProfileDocumentsPage;
