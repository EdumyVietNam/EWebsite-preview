import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import type { UpdateProfileRequest } from '@/entities/dtos'
import { profileApi, type UploadUserDocumentInput } from '@/entities/apis/system-module/profile.api'
import { authQueryKeys, systemMutationKeys, systemQueryKeys } from '@/shared/api'
import {
  invalidateKeys,
  type FileUploadMutationVariables,
  type UploadMutationVariables,
} from '@/entities/queries/shared'

export const profileQueryOptions = {
  getCurrent: () => queryOptions({
    queryKey: authQueryKeys.currentUser(),
    queryFn: ({ signal }) => profileApi.getCurrent({ signal }),
  }),
  getDashboard: () => queryOptions({
    queryKey: systemQueryKeys.profileDashboard(),
    queryFn: ({ signal }) => profileApi.getDashboard({ signal }),
  }),
  getMyDocuments: () => queryOptions({
    queryKey: systemQueryKeys.profileDocuments(),
    queryFn: ({ signal }) => profileApi.getMyDocuments({ signal }),
  }),
} as const

export const profileMutationOptions = {
  update: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.profile.update(),
    mutationFn: (payload: UpdateProfileRequest) => profileApi.update(payload),
    onSuccess: async () =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.profile(),
        authQueryKeys.profiles(),
        authQueryKeys.currentUser(),
      ),
  }),
  uploadAvatar: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.profile.uploadAvatar(),
    mutationFn: ({ file, signal, onUploadProgress }: FileUploadMutationVariables) =>
      profileApi.uploadAvatar(file, { signal, onUploadProgress }),
    onSuccess: async () =>
      invalidateKeys(
        queryClient,
        systemQueryKeys.profile(),
        authQueryKeys.profiles(),
        authQueryKeys.currentUser(),
      ),
  }),
  deleteUser: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.profile.deleteUser(),
    mutationFn: (userId: string) => profileApi.deleteUser(userId),
    onSuccess: async (_, userId) =>
      invalidateKeys(
        queryClient,
        authQueryKeys.users(),
        authQueryKeys.profile(userId),
        systemQueryKeys.profile(),
      ),
  }),
  restoreUser: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.profile.restoreUser(),
    mutationFn: (userId: string) => profileApi.restoreUser(userId),
    onSuccess: async (_, userId) =>
      invalidateKeys(
        queryClient,
        authQueryKeys.users(),
        authQueryKeys.profile(userId),
        systemQueryKeys.profile(),
      ),
  }),
  uploadDocument: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.profile.uploadDocument(),
    mutationFn: ({ signal, onUploadProgress, ...input }: UploadMutationVariables<UploadUserDocumentInput>) =>
      profileApi.uploadDocument(input, { signal, onUploadProgress }),
    onSuccess: async () => invalidateKeys(queryClient, systemQueryKeys.profileDocuments()),
  }),
  deleteDocument: (queryClient: QueryClient) => mutationOptions({
    mutationKey: systemMutationKeys.profile.deleteDocument(),
    mutationFn: (id: number) => profileApi.deleteDocument(id),
    onSuccess: async () => invalidateKeys(queryClient, systemQueryKeys.profileDocuments()),
  }),
} as const
