import { LessonType } from "@/shared/constants";

export const LESSON_TYPE_OPTIONS = [
  { value: LessonType.Video, label: "Video" },
  { value: LessonType.Document, label: "Tài liệu" },
  { value: LessonType.Article, label: "Bài viết" },
] as const;

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  [LessonType.Video]: "Video",
  [LessonType.Document]: "Tài liệu",
  [LessonType.Article]: "Bài viết",
  [LessonType.Quiz]: "Bài kiểm tra",
};
