import {
  FileBlankIcon,
  FileSearchIcon,
  FolderOpenIcon,
  FolderSearchIcon,
} from "@/shared/icons";
import styles from "./profile-empty-state.module.scss";

interface ProfileEmptyStateProps {
  kind: "courses" | "exams";
  message: string;
  compact?: boolean;
  search?: boolean;
}

export const ProfileEmptyState = ({
  kind,
  message,
  compact = false,
  search = false,
}: ProfileEmptyStateProps) => {
  const Icon = kind === "courses"
    ? search ? FolderSearchIcon : FolderOpenIcon
    : search ? FileSearchIcon : FileBlankIcon;

  return (
    <div className={`${styles.empty} ${compact ? styles.compact : ""}`} role="status">
      <span aria-hidden="true" className={styles.iconBadge}>
        <Icon focusable={false} />
        {!search && <span className={styles.noDataMark} />}
      </span>
      <p>{message}</p>
    </div>
  );
};
