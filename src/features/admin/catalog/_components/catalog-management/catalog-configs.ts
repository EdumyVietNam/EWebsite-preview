import { catDocumentTypeApi } from "@/entities/apis/system-module/cat-document-type.api";
import { catExamCategoryApi } from "@/entities/apis/system-module/cat-exam-category.api";
import { catInstructorApplicationRequirementApi } from "@/entities/apis/system-module/cat-instructor-application-requirement.api";
import { catLevelApi } from "@/entities/apis/system-module/cat-level.api";
import { catNotificationTypeApi } from "@/entities/apis/system-module/cat-notification-type.api";
import { catOccupationApi } from "@/entities/apis/system-module/cat-occupation.api";
import { catProvinceApi } from "@/entities/apis/system-module/cat-province.api";
import { catSubjectCategoryApi } from "@/entities/apis/system-module/cat-subject-category.api";
import { catTagApi } from "@/entities/apis/system-module/cat-tag.api";
import { catVoucherTypeApi } from "@/entities/apis/system-module/cat-voucher-type.api";
import type { DocumentTypeResponse } from "@/entities/viewmodels/document-type-response";
import type { ExamCategoryResponse } from "@/entities/viewmodels/exam-category-response";
import type { InstructorApplicationRequirementResponse } from "@/entities/viewmodels/instructor-application-requirement-response";
import type { LevelResponse } from "@/entities/viewmodels/level-response";
import type { NotificationTypeResponse } from "@/entities/viewmodels/notification-type-response";
import type { OccupationResponse } from "@/entities/viewmodels/occupation-response";
import type { ProvinceResponse } from "@/entities/viewmodels/province-response";
import type { SubjectCategoryResponse } from "@/entities/viewmodels/subject-category-response";
import type { TagResponse } from "@/entities/viewmodels/tag-response";
import type { VoucherTypeResponse } from "@/entities/viewmodels/voucher-type-response";
import { systemQueryKeys } from "@/shared/api/query-keys/system-query-keys";
import type { CatalogConfig } from "./types";

export const documentTypesConfig = {
  itemKey: "documentTypes", api: catDocumentTypeApi, keys: systemQueryKeys.catalogs.documentTypes,
} satisfies CatalogConfig<DocumentTypeResponse>;

export const examCategoriesConfig = {
  itemKey: "examCategories", api: catExamCategoryApi, keys: systemQueryKeys.catalogs.examCategories,
  fields: ["parentId", "isDefault", "sortOrder"],
} satisfies CatalogConfig<ExamCategoryResponse>;

export const instructorRequirementsConfig = {
  itemKey: "instructorRequirements", api: catInstructorApplicationRequirementApi, keys: systemQueryKeys.catalogs.instructorApplicationRequirements,
  fields: ["sortOrder"],
} satisfies CatalogConfig<InstructorApplicationRequirementResponse>;

export const levelsConfig = {
  itemKey: "levels", api: catLevelApi, keys: systemQueryKeys.catalogs.levels,
  fields: ["isDefault", "sortOrder"],
} satisfies CatalogConfig<LevelResponse>;

export const notificationTypesConfig = {
  itemKey: "notificationTypes", api: catNotificationTypeApi, keys: systemQueryKeys.catalogs.notificationTypes,
  fields: ["icon", "color", "isDefault", "sortOrder"],
} satisfies CatalogConfig<NotificationTypeResponse>;

export const occupationsConfig = {
  itemKey: "occupations", api: catOccupationApi, keys: systemQueryKeys.catalogs.occupations,
  fields: ["parentId"], parentCreateOnly: true, blankDescription: true,
} satisfies CatalogConfig<OccupationResponse>;

export const provincesConfig = {
  itemKey: "provinces", api: catProvinceApi, keys: systemQueryKeys.catalogs.provinces,
  fields: ["parentId"], blankDescription: true,
} satisfies CatalogConfig<ProvinceResponse>;

export const subjectCategoriesConfig = {
  itemKey: "subjectCategories", api: catSubjectCategoryApi, keys: systemQueryKeys.catalogs.subjectCategories,
  fields: ["parentId", "isDefault", "sortOrder"],
} satisfies CatalogConfig<SubjectCategoryResponse>;

export const tagsConfig = {
  itemKey: "tags", api: catTagApi, keys: systemQueryKeys.catalogs.tags,
  fields: ["sortOrder"],
} satisfies CatalogConfig<TagResponse>;

export const voucherTypesConfig = {
  itemKey: "voucherTypes", api: catVoucherTypeApi, keys: systemQueryKeys.catalogs.voucherTypes,
  fields: ["isDefault", "sortOrder"],
} satisfies CatalogConfig<VoucherTypeResponse>;
