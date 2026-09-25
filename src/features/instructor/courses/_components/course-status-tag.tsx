import { Tag, type TagProps } from "antd";
import { BusinessStatus } from "@/shared/constants";
import styles from "./course-status-tag.module.scss";

const STATUS_META = {
  [BusinessStatus.Draft]: { color: "default", label: "Bản nháp" },
  [BusinessStatus.PendingReview]: {
    color: "processing",
    label: "Chờ duyệt",
  },
  [BusinessStatus.Published]: { color: "success", label: "Đã xuất bản" },
  [BusinessStatus.Archived]: { color: "warning", label: "Đã lưu trữ" },
} as const;

interface CourseStatusTagProps extends Omit<TagProps, "children" | "color"> {
  status: BusinessStatus;
}

export const CourseStatusTag = ({
  className,
  status,
  ...props
}: CourseStatusTagProps) => {
  const meta = STATUS_META[status] ?? {
    color: "default",
    label: "Không xác định",
  };

  return (
    <Tag
      {...props}
      className={[styles.tag, className].filter(Boolean).join(" ")}
      color={meta.color}
    >
      {meta.label}
    </Tag>
  );
};
