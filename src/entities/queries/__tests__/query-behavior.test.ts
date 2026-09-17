import { QueryClient, type QueryFunction } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { courseApi, userApi, type CourseResponse } from '@/entities'
import {
  authMutationOptions,
  chatQueryOptions,
  courseQueryOptions,
  jobQueryOptions,
  paymentOrderQueryOptions,
  profileMutationOptions,
  systemCourseMutationOptions,
  userQueryOptions,
} from '@/entities/queries'
import {
  authQueryKeys,
  courseQueryKeys,
  paymentQueryKeys,
  systemQueryKeys,
} from '@/shared/api'
import { OrderStatus } from '@/shared/constants'

describe('query keys and options', () => {
  it('opts the login form into global API error toasts', () => {
    expect(authMutationOptions.login().meta).toEqual({
      showErrorToast: true,
    })
  })

  it('opts the register form into global API error toasts', () => {
    expect(authMutationOptions.register().meta).toEqual({
      showErrorToast: true,
    })
  })

  it('normalizes optional values and keeps chat cursor out of the key', () => {
    expect(courseQueryKeys.cart()).toEqual(courseQueryKeys.cart(null))
    expect(systemQueryKeys.chatMessages(7)).toEqual(
      systemQueryKeys.chatMessages(7, 30),
    )
    expect(systemQueryKeys.chatMessages(7, 20)).not.toEqual(
      systemQueryKeys.chatMessages(7, 30),
    )
  })

  it('forwards the TanStack Query abort signal to the API', async () => {
    const controller = new AbortController()
    const response = { id: 12 } as CourseResponse
    const apiSpy = vi.spyOn(courseApi, 'getById').mockResolvedValue(response)
    const options = courseQueryOptions.getById(12)

    await (options.queryFn as QueryFunction)(
      {
        client: new QueryClient(),
        meta: undefined,
        queryKey: options.queryKey,
        signal: controller.signal,
      },
    )

    expect(apiSpy).toHaveBeenCalledWith(12, { signal: controller.signal })
  })

  it('loads the authenticated user with its dedicated query key', async () => {
    const controller = new AbortController()
    const apiSpy = vi.spyOn(userApi, 'getCurrent').mockResolvedValue({
      id: 'user-1',
    } as Awaited<ReturnType<typeof userApi.getCurrent>>)
    const options = userQueryOptions.getCurrent()

    expect(options.queryKey).toEqual(authQueryKeys.currentUser())
    await (options.queryFn as QueryFunction)({
      client: new QueryClient(),
      meta: undefined,
      queryKey: options.queryKey,
      signal: controller.signal,
    })

    expect(apiSpy).toHaveBeenCalledWith({ signal: controller.signal })
  })

  it('stops status polling at terminal states', () => {
    const paymentInterval = paymentOrderQueryOptions.getStatus('PAY-1')
      .refetchInterval as (query: unknown) => number | false
    const jobInterval = jobQueryOptions.trackingProgress('job-1')
      .refetchInterval as (query: unknown) => number | false

    expect(paymentInterval({ state: { data: undefined } })).toBe(3_000)
    expect(paymentInterval({ state: { data: { data: { orderStatus: OrderStatus.Pending } } } })).toBe(3_000)
    expect(paymentInterval({ state: { data: { data: { orderStatus: OrderStatus.Paid } } } })).toBe(false)
    expect(jobInterval({ state: { data: { status: 'Processing' } } })).toBe(3_000)
    expect(jobInterval({ state: { data: { status: 'Completed' } } })).toBe(false)
    expect(jobInterval({ state: { data: { status: 'Failed' } } })).toBe(false)
  })

  it('uses nextCursor as the next infinite chat page parameter', () => {
    const options = chatQueryOptions.getMessages({ conversationId: 4 })
    const getNextPageParam = options.getNextPageParam as (...args: unknown[]) => unknown

    expect(getNextPageParam({ hasMore: true, nextCursor: 90 }, [], null, [])).toBe(90)
    expect(getNextPageParam({ hasMore: false, nextCursor: 90 }, [], null, [])).toBeUndefined()
  })

  it('invalidates both System and Course caches after an admin course deletion', async () => {
    const queryClient = new QueryClient()
    const invalidateSpy = vi
      .spyOn(queryClient, 'invalidateQueries')
      .mockResolvedValue(undefined)
    const options = systemCourseMutationOptions.delete(queryClient)
    const onSuccess = options.onSuccess as (...args: unknown[]) => Promise<unknown>

    await onSuccess(undefined, 15, undefined, {})

    const invalidatedKeys = invalidateSpy.mock.calls.map(
      ([filters]) => filters?.queryKey,
    )
    expect(invalidatedKeys).toContainEqual(systemQueryKeys.courses())
    expect(invalidatedKeys).toContainEqual(systemQueryKeys.courseDetail(15))
    expect(invalidatedKeys).toContainEqual(courseQueryKeys.courses())
    expect(invalidatedKeys).toContainEqual(courseQueryKeys.courseDetail(15))
  })

  it('invalidates the authenticated user after a profile update', async () => {
    const queryClient = new QueryClient()
    const invalidateSpy = vi
      .spyOn(queryClient, 'invalidateQueries')
      .mockResolvedValue(undefined)
    const options = profileMutationOptions.update(queryClient)
    const onSuccess = options.onSuccess as (...args: unknown[]) => Promise<unknown>

    await onSuccess(undefined, {}, undefined, {})

    const invalidatedKeys = invalidateSpy.mock.calls.map(
      ([filters]) => filters?.queryKey,
    )
    expect(invalidatedKeys).toContainEqual(authQueryKeys.currentUser())
  })

  it('keeps payment order and status keys distinct', () => {
    expect(paymentQueryKeys.order('PAY-1')).not.toEqual(
      paymentQueryKeys.orderStatus('PAY-1'),
    )
  })
})
