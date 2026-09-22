import type { QueryKey } from "@tanstack/react-query";
import type { ApiCallOptions } from "@/shared/api/options";
import type { GeneralStatus } from "@/shared/constants";
import type { PagingRequest } from "@/shared/types/paging-request";
import type { PagingResponse } from "@/shared/types/paging-response";

export interface CatalogEntry {
  id: number;
  code: string;
  name: string;
  description: string | null;
  status: GeneralStatus;
  createdAt: string;
  sortOrder?: number;
  isDefault?: boolean;
  parentId?: number | null;
  parent?: { name: string } | null;
  children?: CatalogEntry[] | null;
  icon?: string | null;
  color?: string | null;
  createdBy?: string | null;
}

export interface CatalogPayload {
  id?: number;
  code: string;
  name: string;
  description: string | null;
  status: GeneralStatus;
  createdAt?: string;
  sortOrder?: number;
  isDefault?: boolean;
  parentId?: number | null;
  icon?: string | null;
  color?: string | null;
}

export type CatalogExtraField =
  | "sortOrder"
  | "isDefault"
  | "parentId"
  | "icon"
  | "color";

export interface CatalogApi<T extends CatalogEntry> {
  getActive: (options?: ApiCallOptions) => Promise<T[]>;
  pagination: (request: PagingRequest, options?: ApiCallOptions) => Promise<PagingResponse<T>>;
  getById: (id: number, options?: ApiCallOptions) => Promise<T>;
  create: (payload: CatalogPayload) => Promise<T>;
  update: (id: number, payload: CatalogPayload) => Promise<T>;
  delete: (id: number) => Promise<void>;
}

export interface CatalogKeys {
  all: QueryKey;
  active: () => QueryKey;
  list: (request: Readonly<PagingRequest>) => QueryKey;
  detail: (id: number) => QueryKey;
}

export interface CatalogConfig<T extends CatalogEntry> {
  itemKey:
    | "documentTypes"
    | "examCategories"
    | "instructorRequirements"
    | "levels"
    | "notificationTypes"
    | "occupations"
    | "provinces"
    | "subjectCategories"
    | "tags"
    | "voucherTypes";
  api: CatalogApi<T>;
  keys: CatalogKeys;
  fields?: readonly CatalogExtraField[];
  /** Backend update DTO does not accept a parent link for occupations. */
  parentCreateOnly?: boolean;
  /** Province/occupation view models declare Description as non-nullable string. */
  blankDescription?: boolean;
}
