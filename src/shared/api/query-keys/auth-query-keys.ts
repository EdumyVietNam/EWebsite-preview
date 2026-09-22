import type { PagingRequest } from '@/shared/types/paging-request'

const authRootKey = ['auth'] as const

export const authQueryKeys = {
  all: authRootKey,
  profiles: () => [...authRootKey, 'profiles'] as const,
  profile: (userId: string) =>
    [...authRootKey, 'profiles', userId] as const,
  users: () => [...authRootKey, 'users'] as const,
  currentUser: () => [...authRootKey, 'users', 'current'] as const,
  userLists: () => [...authRootKey, 'users', 'list'] as const,
  userList: (params: Readonly<PagingRequest>) =>
    [...authRootKey, 'users', 'list', params] as const,
  roles: () => [...authRootKey, 'roles'] as const,
} as const
