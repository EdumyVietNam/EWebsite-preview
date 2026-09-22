import type { InstructorRequestDocumentResponse } from "@/entities/viewmodels/instructor-request-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useLocaleRouter } from "@/shared/hooks/use-locale-router";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import {
  ExternalLinkIcon,
  FileDocumentIcon,
  Image01Icon,
} from "@/shared/icons";
import { formatDate } from "@/shared/lib/i18n/formatters";
import styles from "./instructor-document-preview.module.scss";

const PREVIEWABLE_EXTENSIONS = new Set([
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "bmp",
  "gif",
]);
const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "bmp", "gif"]);

const inspectFileUrl = (fileUrl: string | null) => {
  if (!fileUrl?.trim()) return null;
  try {
    const url = new URL(fileUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    const lastSegment = decodeURIComponent(url.pathname.split("/").at(-1) ?? "");
    const dotIndex = lastSegment.lastIndexOf(".");
    const extension = dotIndex >= 0 ? lastSegment.slice(dotIndex + 1).toLowerCase() : "";
    return {
      extension,
      fallbackName: lastSegment,
      previewable: PREVIEWABLE_EXTENSIONS.has(extension),
      url: url.toString(),
    };
  } catch {
    return null;
  }
};

interface InstructorDocumentPreviewProps {
  document: InstructorRequestDocumentResponse;
}

export const InstructorDocumentPreview = ({
  document,
}: InstructorDocumentPreviewProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.adminInstructorRequests,
  });
  const { language } = useLocaleRouter();
  const file = inspectFileUrl(document.fileUrl);
  const fileName = document.fileName?.trim() || file?.fallbackName || t("documents.unnamed");
  const isImage = Boolean(file && IMAGE_EXTENSIONS.has(file.extension));

  return (
    <li className={styles.document}>
      <span aria-hidden="true" className={styles.icon}>
        {isImage ? <Image01Icon focusable={false} /> : <FileDocumentIcon focusable={false} />}
      </span>
      <div className={styles.copy}>
        <strong title={fileName}>{fileName}</strong>
        <span>
          {document.applicationType?.name?.trim() || t("documents.unknownType")}
        </span>
        <small>{formatDate(document.uploadedAt, language)}</small>
      </div>
      {file?.extension && (
        <span className={styles.extension}>{file.extension.toLocaleUpperCase()}</span>
      )}
      {file?.previewable ? (
        <a
          className={styles.previewLink}
          href={file.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          <ExternalLinkIcon aria-hidden focusable={false} />
          {t("documents.preview")}
        </a>
      ) : (
        <span className={styles.unavailable}>{t("documents.unavailable")}</span>
      )}
    </li>
  );
};
