import type { ReactNode } from "react";
import { Upload, type UploadProps } from "antd";
import { Button } from "@/shared/components/button/button";
import { AppInput } from "@/shared/components/input/app-input";
import { AppRadio } from "@/shared/components/radio/app-radio";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { CloudUploadIcon } from "@/shared/icons";
import styles from "../course-lesson.module.scss";

export type VideoSource = "upload" | "youtube";

interface VideoContentEditorProps {
  beforeUpload: UploadProps["beforeUpload"];
  contentProcessing: boolean;
  directVideoUrl: string | null;
  editable: boolean;
  lessonTitle: string;
  onSaveYoutube: () => void;
  onSourceChange: (source: VideoSource) => void;
  onYoutubeChange: (value: string) => void;
  savingYoutube: boolean;
  source: VideoSource;
  uploadProgress: ReactNode;
  youtubeEmbedUrl: string | null;
  youtubeValue: string;
}

export const VideoContentEditor = ({
  beforeUpload,
  contentProcessing,
  directVideoUrl,
  editable,
  lessonTitle,
  onSaveYoutube,
  onSourceChange,
  onYoutubeChange,
  savingYoutube,
  source,
  uploadProgress,
  youtubeEmbedUrl,
  youtubeValue,
}: VideoContentEditorProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });

  return (
    <div className={styles.videoEditor}>
      <AppRadio.Group
        block
        className={styles.sourceTabs}
        disabled={!editable || contentProcessing}
        optionType="button"
        value={source}
        onChange={(event) => onSourceChange(event.target.value)}
      >
        <AppRadio.Button value="upload">
          {t("lesson.video.uploadTab")}
        </AppRadio.Button>
        <AppRadio.Button value="youtube">
          {t("lesson.video.youtubeTab")}
        </AppRadio.Button>
      </AppRadio.Group>

      {source === "youtube" ? (
        <div className={styles.youtubePanel}>
          <div className={styles.youtubeInput}>
            <AppInput
              disabled={!editable}
              placeholder={t("lesson.video.youtubePlaceholder")}
              status={youtubeValue && !youtubeEmbedUrl ? "error" : undefined}
              value={youtubeValue}
              onChange={(event) => onYoutubeChange(event.target.value)}
            />
            {editable && (
              <Button
                appearance="primary"
                disabled={!youtubeEmbedUrl}
                loading={savingYoutube}
                onClick={onSaveYoutube}
              >
                {t("lesson.video.saveYoutube")}
              </Button>
            )}
          </div>
          {youtubeValue && !youtubeEmbedUrl && (
            <span className={styles.fieldError}>
              {t("lesson.video.invalidYoutube")}
            </span>
          )}
          {youtubeEmbedUrl && (
            <div className={styles.videoPreview}>
              <iframe
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                src={youtubeEmbedUrl}
                title={t("lesson.video.previewTitle", { title: lessonTitle })}
              />
            </div>
          )}
        </div>
      ) : (
        <>
          <Upload.Dragger
            accept="video/mp4,video/webm,video/quicktime,.avi,.mkv,.m4v"
            beforeUpload={beforeUpload}
            className={styles.uploadZone}
            disabled={!editable || contentProcessing}
            maxCount={1}
            showUploadList={false}
          >
            <span className={styles.uploadIcon}>
              <CloudUploadIcon />
            </span>
            <div className={styles.uploadCopy}>
              <strong>{t("lesson.video.dropTitle")}</strong>
              <span>{t("lesson.video.dropHint")}</span>
            </div>
            <span className={styles.uploadAction}>
              {t("lesson.video.choose")}
            </span>
            <small>{t("lesson.video.formats")}</small>
          </Upload.Dragger>
          {uploadProgress}
          {directVideoUrl && !contentProcessing && (
            <div className={styles.videoPreview}>
              <video controls preload="metadata" src={directVideoUrl}>
                {t("lesson.video.unsupported")}
              </video>
            </div>
          )}
        </>
      )}
    </div>
  );
};
