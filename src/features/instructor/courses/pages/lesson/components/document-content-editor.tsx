import type { ReactNode } from "react";
import { Upload, type UploadProps } from "antd";
import type { ResourceResponse } from "@/entities/viewmodels/resource-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ExternalLinkIcon, FileAddIcon, FileDocumentIcon } from "@/shared/icons";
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
          {resources.map((resource) => (
            <a
              href={resource.url}
              key={resource.id}
              rel="noreferrer"
              target="_blank"
            >
              <FileDocumentIcon />
              <strong>{resource.title}</strong>
              <ExternalLinkIcon />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
