import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { CreateRoleRequest } from '@/entities/dtos/create-role-request'
import type { GrantRolesRequest } from '@/entities/dtos/grant-roles-request'
import type { UpdateRoleRequest } from '@/entities/dtos/update-role-request'
import { permissionApi } from '@/entities/apis/authen-module/permission.api'
import { invalidateKeys } from '@/entities/queries/shared'
import { authMutationKeys } from '@/shared/api/query-keys/auth-mutation-keys'
import { authQueryKeys } from '@/shared/api/query-keys/auth-query-keys'
import { systemQueryKeys } from '@/shared/api/query-keys/system-query-keys'

export const permissionQueryOptions = {
  listRoles: () => queryOptions({
    queryKey: authQueryKeys.roles(),
    queryFn: ({ signal }) => permissionApi.listRoles({ signal }),
  }),
} as const

const invalidateRoles = (queryClient: QueryClient) =>
  invalidateKeys(queryClient, authQueryKeys.roles())

const invalidateUserRoles = (queryClient: QueryClient) =>
  invalidateKeys(queryClient, authQueryKeys.users(), authQueryKeys.profiles())

const invalidateInstructorReview = (queryClient: QueryClient) =>
  invalidateKeys(
    queryClient,
    authQueryKeys.users(),
    authQueryKeys.profiles(),
    systemQueryKeys.instructorRequests(),
  )

type UserRoleParams = { userId: string; roleId: string }

export const permissionMutationOptions = {
  createRole: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.createRole(),
    mutationFn: (payload: CreateRoleRequest) => permissionApi.createRole(payload),
    onSuccess: () => invalidateRoles(queryClient),
  }),
  updateRole: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.updateRole(),
    mutationFn: (payload: UpdateRoleRequest) => permissionApi.updateRole(payload),
    onSuccess: () => invalidateKeys(
      queryClient,
      authQueryKeys.roles(),
      authQueryKeys.users(),
      authQueryKeys.profiles(),
    ),
  }),
  deleteRole: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.deleteRole(),
    mutationFn: (id: string) => permissionApi.deleteRole(id),
    onSuccess: () => invalidateRoles(queryClient),
  }),
  grantRole: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.grantRole(),
    mutationFn: ({ userId, roleId }: UserRoleParams) =>
      permissionApi.grantRole(userId, roleId),
    onSuccess: () => invalidateUserRoles(queryClient),
  }),
  grantRoles: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.grantRoles(),
    mutationFn: ({ userId, payload }: { userId: string; payload: GrantRolesRequest }) =>
      permissionApi.grantRoles(userId, payload),
    onSuccess: () => invalidateUserRoles(queryClient),
  }),
  revokeRole: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.revokeRole(),
    mutationFn: ({ userId, roleId }: UserRoleParams) =>
      permissionApi.revokeRole(userId, roleId),
    onSuccess: () => invalidateUserRoles(queryClient),
  }),
  confirmInstructor: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.confirmInstructor(),
    mutationFn: (id: number) => permissionApi.confirmInstructor(id),
    onSuccess: () => invalidateInstructorReview(queryClient),
  }),
  rejectInstructor: (queryClient: QueryClient) => mutationOptions({
    mutationKey: authMutationKeys.rejectInstructor(),
    mutationFn: (id: number) => permissionApi.rejectInstructor(id),
    onSuccess: () => invalidateInstructorReview(queryClient),
  }),
} as const
