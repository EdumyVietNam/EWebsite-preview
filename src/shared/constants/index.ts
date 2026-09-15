export const Gender = { Other: 0, Male: 1, Female: 2 } as const;
export type Gender = (typeof Gender)[keyof typeof Gender];

export const GeneralStatus = { Deleted: -1, InActive: 0, Active: 1 } as const;
export type GeneralStatus = (typeof GeneralStatus)[keyof typeof GeneralStatus];

export const BusinessStatus = { Draft: 0, Published: 1, Archived: 2 } as const;
export type BusinessStatus =
  (typeof BusinessStatus)[keyof typeof BusinessStatus];

export const TokenType = {
  RefreshToken: 0,
  EmailVerification: 1,
  PasswordReset: 2,
} as const;
export type TokenType = (typeof TokenType)[keyof typeof TokenType];

export const SystemRole = {
  Admin: 0,
  Maintainer: 1,
  Instructor: 2,
  User: 3,
} as const;
export type SystemRole = (typeof SystemRole)[keyof typeof SystemRole];

/** Canonical value set from SystemManagementModule. */
export const MediaType = {
  Video: 0,
  Document: 1,
  Article: 2,
  Other: 3,
} as const;
export type MediaType = (typeof MediaType)[keyof typeof MediaType];

/** Course module adds Image and therefore uses different numeric values. */
export const CourseMediaType = {
  Video: 0,
  Document: 1,
  Article: 2,
  Image: 3,
  Other: 4,
} as const;
export type CourseMediaType =
  (typeof CourseMediaType)[keyof typeof CourseMediaType];

export const LessonType = {
  Video: 0,
  Document: 1,
  Article: 2,
  Quiz: 3,
} as const;
export type LessonType = (typeof LessonType)[keyof typeof LessonType];

export const VideoStatus = {
  Pending: 0,
  Processing: 1,
  Ready: 2,
  Failed: 3,
} as const;
export type VideoStatus = (typeof VideoStatus)[keyof typeof VideoStatus];

export const OrderStatus = {
  Pending: 0,
  Paid: 1,
  Failed: 2,
  Cancelled: 3,
  Expired: 4,
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const TransactionProcessStatus = {
  Pending: 0,
  Matched: 1,
  Unmatched: 2,
  AmountMismatch: 3,
  Duplicate: 4,
  Ignored: 5,
} as const;
export type TransactionProcessStatus =
  (typeof TransactionProcessStatus)[keyof typeof TransactionProcessStatus];

export const OrderItemType = { Course: 0, Exam: 1 } as const;
export type OrderItemType = (typeof OrderItemType)[keyof typeof OrderItemType];

export const ExamType = { Course: 0, Standalone: 1 } as const;
export type ExamType = (typeof ExamType)[keyof typeof ExamType];

export const JobProgressStatus = {
  Pending: 0,
  Processing: 1,
  Completed: 2,
  Failed: 3,
} as const;
export type JobProgressStatus =
  (typeof JobProgressStatus)[keyof typeof JobProgressStatus];

/** Canonical value set from SystemManagementModule. */
export const JobType = {
  Email: 0,
  AvatarUpload: 1,
  DocumentUpload: 2,
} as const;
export type JobType = (typeof JobType)[keyof typeof JobType];

/** Course module has a wider JobType enum than the canonical System model. */
export const CourseJobType = {
  Email: 0,
  AvatarUpload: 1,
  CourseThumbnailUpload: 2,
  VideoUpload: 3,
  DocumentUpload: 4,
  QuestionImport: 5,
  WordQuestionImport: 6,
} as const;
export type CourseJobType = (typeof CourseJobType)[keyof typeof CourseJobType];

export type JobProgressStatusName = keyof typeof JobProgressStatus;
export type CourseJobTypeName = keyof typeof CourseJobType;
export type VideoStatusName = keyof typeof VideoStatus;

export const SP_CONSTANT = {
  TRAN_KEYS_PREFIX: {
    common: 'common',
    session: 'common.session',
    authorization: 'common.authorization',
    language: 'common.language',
    login: 'auth.login',
    apiErrors: 'errors',
    home: 'pages.home',
    notFound: 'pages.notFound',
  },
} as const;
