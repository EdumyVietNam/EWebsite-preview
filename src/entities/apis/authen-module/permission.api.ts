import type {
  CreateRoleRequest,
  GrantRolesRequest,
  UpdateRoleRequest,
} from "@/entities/dtos";
import type { RoleResponse } from "@/entities/viewmodels";
import {
  authApiClient,
  buildEndpoint,
  createApiRequester,
  type ApiCallOptions,
} from "@/shared/api";

const permissionRequest = createApiRequester(authApiClient);
const path = "/api/v2/Permission";

/** Active endpoints from Authentication PermissionController. */
export const permissionApi = {
  listRoles: (options?: ApiCallOptions) =>
    permissionRequest<RoleResponse[]>({
      method: "GET",
      url: path,
      signal: options?.signal,
    }),
  createRole: (payload: CreateRoleRequest, options?: ApiCallOptions) =>
    permissionRequest<string>({
      method: "POST",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  updateRole: (payload: UpdateRoleRequest, options?: ApiCallOptions) =>
    permissionRequest<string>({
      method: "PUT",
      url: path,
      data: payload,
      signal: options?.signal,
    }),
  deleteRole: (id: string, options?: ApiCallOptions) =>
    permissionRequest<string>({
      method: "DELETE",
      url: buildEndpoint(`${path}/:id`, { id }),
      signal: options?.signal,
    }),
  grantRole: (userId: string, roleId: string, options?: ApiCallOptions) =>
    permissionRequest<void>({
      method: "POST",
      url: buildEndpoint(`${path}/users/:userId/roles/:roleId`, {
        userId,
        roleId,
      }),
      signal: options?.signal,
    }),
  grantRoles: (
    userId: string,
    payload: GrantRolesRequest,
    options?: ApiCallOptions,
  ) =>
    permissionRequest<void>({
      method: "POST",
      url: buildEndpoint(`${path}/users/:userId/roles`, { userId }),
      data: payload,
      signal: options?.signal,
    }),
  revokeRole: (userId: string, roleId: string, options?: ApiCallOptions) =>
    permissionRequest<void>({
      method: "DELETE",
      url: buildEndpoint(`${path}/users/:userId/roles/:roleId`, {
        userId,
        roleId,
      }),
      signal: options?.signal,
    }),
  confirmInstructor: (instructorRequestId: number, options?: ApiCallOptions) =>
    permissionRequest<void>({
      method: "POST",
      url: buildEndpoint(`${path}/ConfirmInstructor/:instructorRequestId`, {
        instructorRequestId,
      }),
      signal: options?.signal,
    }),
  rejectInstructor: (instructorRequestId: number, options?: ApiCallOptions) =>
    permissionRequest<void>({
      method: "POST",
      url: buildEndpoint(`${path}/RejectInstructor/:instructorRequestId`, {
        instructorRequestId,
      }),
      signal: options?.signal,
    }),
} as const;
