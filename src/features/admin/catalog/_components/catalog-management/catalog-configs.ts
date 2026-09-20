import {
  catDocumentTypeApi,
  catExamCategoryApi,
  catInstructorApplicationRequirementApi,
  catLevelApi,
  catNotificationTypeApi,
  catOccupationApi,
  catProvinceApi,
  catSubjectCategoryApi,
  catTagApi,
  catVoucherTypeApi,
} from "@/entities";
import type {
  DocumentTypeResponse,
  ExamCategoryResponse,
  InstructorApplicationRequirementResponse,
  LevelResponse,
  NotificationTypeResponse,
  OccupationResponse,
  ProvinceResponse,
  SubjectCategoryResponse,
  TagResponse,
  VoucherTypeResponse,
} from "@/entities/viewmodels";
import { systemQueryKeys } from "@/shared/api";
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
