import { useRef } from "react";
import { Progress, Spin } from "antd";
import type { CourseResponse } from "@/entities/viewmodels/course-response";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { Image01Icon } from "@/shared/icons";
import styles from "../course-builder.module.scss";

interface CourseOverviewProps {
  completed: number;
  course: CourseResponse;
  editable: boolean;
  onThumbnailUpload: (file: File) => void;
  thumbnailProcessing: boolean;
}

export const CourseOverview = ({
  completed,
  course,
  editable,
  onThumbnailUpload,
  thumbnailProcessing,
}: CourseOverviewProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const canUpload = editable && !thumbnailProcessing;
  const openFilePicker = () => canUpload && fileRef.current?.click();

  return (
    <div className={styles.overview}>
      <div
        aria-label={editable ? t("builder.thumbnail.choose") : undefined}
        className={`${styles.thumbnail} ${editable ? styles.thumbnailEditable : ""} ${thumbnailProcessing ? styles.thumbnailBusy : ""}`}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (canUpload && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            openFilePicker();
          }
        }}
        role={editable ? "button" : undefined}
        tabIndex={canUpload ? 0 : undefined}
      >
        {course.thumbnailUrl ? (
          <img
            alt={t("builder.thumbnail.alt", { title: course.title })}
            src={course.thumbnailUrl}
          />
        ) : (
          <>
            <Image01Icon />
            <strong>{t("builder.thumbnail.add")}</strong>
            <span>{t("builder.thumbnail.hint")}</span>
          </>
        )}
        {thumbnailProcessing && (
          <div className={styles.thumbnailStatus}>
            <Spin size="small" />
            <strong>{t("builder.thumbnail.processing")}</strong>
            <span>{t("builder.thumbnail.processingHint")}</span>
          </div>
        )}
      </div>
      <input
        ref={fileRef}
        hidden
        accept="image/png,image/jpeg,image/webp"
        disabled={!canUpload}
        type="file"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onThumbnailUpload(file);
          event.target.value = "";
        }}
      />
      <div className={styles.progressCard}>
        <span>{t("builder.completion.label")}</span>
        <strong>{t("builder.completion.summary", { completed })}</strong>
        <Progress percent={completed * 25} showInfo={false} />
        <ul>
          <li>{t("builder.completion.metadata")}</li>
          <li>{t("builder.completion.thumbnail")}</li>
          <li>{t("builder.completion.section")}</li>
          <li>{t("builder.completion.lesson")}</li>
        </ul>
      </div>
    </div>
  );
};
