import { useState, type ReactNode } from "react";
import { Upload, type UploadProps } from "antd";
import type { ResourceResponse } from "@/entities/viewmodels/resource-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ExternalLinkIcon, FileAddIcon, FileDocumentIcon } from "@/shared/icons";
import { getDocumentPreviewInfo } from "@/entities/lib/course-media/document-preview";
import styles from "../course-lesson.module.scss";

interface DocumentContentEditorProps {
  beforeUpload: UploadProps["beforeUpload"];
  contentProcessing: boolean;
  editable: boolean;
  resources: ResourceResponse[];
  uploadProgress: ReactNode;
}

export const DocumentContentEditor = ({
  beforeUpload,
  contentProcessing,
  editable,
  resources,
  uploadProgress,
}: DocumentContentEditorProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedResource =
    resources.find((resource) => resource.id === selectedId) ?? resources[0];
  const preview = getDocumentPreviewInfo(selectedResource);

  return (
    <div className={styles.documentEditor}>
      <Upload.Dragger
        accept=".pdf,.doc,.docx,.xls,.xlsx,.pptx"
        beforeUpload={beforeUpload}
        className={styles.uploadZone}
        disabled={!editable || contentProcessing}
        maxCount={1}
        showUploadList={false}
      >
        <span className={styles.uploadIcon}>
          <FileAddIcon />
        </span>
        <div className={styles.uploadCopy}>
          <strong>{t("lesson.document.dropTitle")}</strong>
          <span>{t("lesson.document.dropHint")}</span>
        </div>
        <span className={styles.uploadAction}>
          {t("lesson.document.choose")}
        </span>
        <small>{t("lesson.document.formats")}</small>
      </Upload.Dragger>
      {uploadProgress}
      {resources.length > 0 && (
        <div className={styles.resources}>
          <span>{t("lesson.document.current")}</span>
          <div className={styles.resourceList}>
            {resources.map((resource) => (
              <button
                className={
                  resource.id === selectedResource?.id
                    ? styles.resourceActive
                    : undefined
                }
                key={resource.id}
                type="button"
                onClick={() => setSelectedId(resource.id)}
              >
                <FileDocumentIcon />
                <span>
                  <strong>{resource.title}</strong>
                  <small>{t("lesson.document.selectToPreview")}</small>
                </span>
              </button>
            ))}
          </div>
          {selectedResource && (
            <div className={styles.documentPreview}>
              <div className={styles.previewHeader}>
                <div>
                  <FileDocumentIcon />
                  <span>
                    <strong>{selectedResource.title}</strong>
                    <small>
                      {preview?.extension
                        ? preview.extension.toLocaleUpperCase()
                        : t("lesson.document.unknownFormat")}
                    </small>
                  </span>
                </div>
                {preview && (
                  <a
                    href={preview.sourceUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("lesson.document.openOriginal")}
                    <ExternalLinkIcon />
                  </a>
                )}
              </div>
              {preview?.embedUrl ? (
                <iframe
                  referrerPolicy="no-referrer"
                  src={preview.embedUrl}
                  title={t("lesson.document.previewTitle", {
                    title: selectedResource.title,
                  })}
                />
              ) : (
                <div className={styles.previewUnavailable}>
                  <FileDocumentIcon />
                  <strong>{t("lesson.document.previewUnavailable")}</strong>
                  <p>{t("lesson.document.previewUnavailableHint")}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
