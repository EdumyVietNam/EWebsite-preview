import { Progress } from "antd";
import styles from "../course-lesson.module.scss";

interface UploadProgressProps {
  fileName: string;
  percent: number;
  processingLabel: string;
}

export const UploadProgress = ({
  fileName,
  percent,
  processingLabel,
}: UploadProgressProps) => (
  <div className={styles.uploadStatus} role="status">
    <div>
      <strong>{processingLabel}</strong>
      <span>{fileName}</span>
    </div>
    <Progress percent={percent} showInfo={false} status="active" />
  </div>
);
