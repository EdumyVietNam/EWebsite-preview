import { Tag, type TagProps } from "antd";
import { BusinessStatus } from "@/shared/constants";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import styles from "./course-status-tag.module.scss";

const STATUS_META = {
  [BusinessStatus.Draft]: { color: "default", key: "draft" },
  [BusinessStatus.PendingReview]: {
    color: "processing",
    key: "pendingReview",
  },
  [BusinessStatus.Published]: { color: "success", key: "published" },
  [BusinessStatus.Archived]: { color: "warning", key: "archived" },
} as const;

interface CourseStatusTagProps extends Omit<TagProps, "children" | "color"> {
  status: BusinessStatus;
}

export const CourseStatusTag = ({
  className,
  status,
  ...props
}: CourseStatusTagProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.instructorCourses,
  });
  const meta = STATUS_META[status] ?? {
    color: "default",
    key: "unknown",
  };

  return (
    <Tag
      {...props}
      className={[styles.tag, className].filter(Boolean).join(" ")}
      color={meta.color}
    >
      {t(`status.${meta.key}`)}
    </Tag>
  );
};
