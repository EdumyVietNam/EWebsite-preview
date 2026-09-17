import { describe, expect, it } from 'vitest'
import { appRoutes } from '../../route-config'
import { buildConfiguredRoutes } from '../route-builder'
import {
  AppLayout,
  RouteTitleKey,
  type AppRouteConfig,
  type AppRouteHandle,
} from '../route-types'

const route = (
  id: string,
  layout?: AppLayout,
): AppRouteConfig => ({
  id,
  path: id,
  titleKey: RouteTitleKey.Home,
  element: <div>{id}</div>,
  layout,
})

describe('configured route builder', () => {
  it('keeps the login page outside the user layout navbar', () => {
    const loginRoute = appRoutes.find((item) => item.id === 'login')

    expect(loginRoute?.layout).toBe(AppLayout.Standalone)
  })

  it('registers the public account creation and activation flow', () => {
    const routesById = new Map(appRoutes.map((item) => [item.id, item]))

    expect(routesById.get('register')).toMatchObject({
      path: 'register',
      layout: AppLayout.Standalone,
    })
    expect(routesById.get('check-email')).toMatchObject({
      path: 'check-email',
      layout: AppLayout.Standalone,
    })
    expect(routesById.get('active-account')).toMatchObject({
      path: 'active-account',
      layout: AppLayout.Standalone,
    })
  })

  it('uses UserLayout by default and keeps standalone routes outside it', () => {
    const routes = buildConfiguredRoutes([
      route('login', AppLayout.Standalone),
      route('home'),
    ])

    expect(routes).toHaveLength(2)
    expect(routes[0].path).toBe('login')
    expect(routes[1].children?.[0].path).toBe('home')
    expect(
      (routes[1].children?.[0].handle as AppRouteHandle).routeMetadata.layout,
    ).toBe(AppLayout.User)
  })

  it('groups admin and instructor routes behind their layout branches', () => {
    const routes = buildConfiguredRoutes([
      route('management', AppLayout.Admin),
      route('teaching', AppLayout.Instructor),
    ])

    expect(routes).toHaveLength(2)
    expect(routes[0].children?.[0].children?.[0].path).toBe('management')
    expect(routes[1].children?.[0].children?.[0].path).toBe('teaching')
  })
})
