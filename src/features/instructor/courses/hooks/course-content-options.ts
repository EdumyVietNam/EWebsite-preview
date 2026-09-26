import { LessonType } from "@/shared/constants";

export const EDITABLE_LESSON_TYPES = [
  LessonType.Video,
  LessonType.Document,
  LessonType.Article,
] as const;

export const LESSON_TYPE_KEYS = {
  [LessonType.Video]: "video",
  [LessonType.Document]: "document",
  [LessonType.Article]: "article",
  [LessonType.Quiz]: "quiz",
} as const;
