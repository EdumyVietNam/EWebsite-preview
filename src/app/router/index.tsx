import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { lazy, type FC } from "react";
import { RootLayout } from "@/app/layouts/root-layout";
import { RouteErrorPage } from "./config/route-error-page";
import { appRoutes, googleCallbackRoute } from "./route-config";
import {
  buildConfiguredRoutes,
  createLeafRoute,
} from "./config/route-builder";
import {
  CanonicalLocaleRedirect,
  LocaleBoundary,
} from "./config/locale-routing";

const NotFoundPage = lazy(
  () => import("@/features/common/not-found/pages/not-found"),
);

const router = createBrowserRouter([
  { path: "/", element: <CanonicalLocaleRedirect /> },
  { path: "/login", element: <CanonicalLocaleRedirect /> },
  { path: "/register", element: <CanonicalLocaleRedirect /> },
  { path: "/check-email", element: <CanonicalLocaleRedirect /> },
  { path: "/active-account", element: <CanonicalLocaleRedirect /> },
  { path: "/forgot-password", element: <CanonicalLocaleRedirect /> },
  { path: "/reset-email", element: <CanonicalLocaleRedirect /> },
  { path: "/reset-password", element: <CanonicalLocaleRedirect /> },
  { path: "/reset-success", element: <CanonicalLocaleRedirect /> },
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [createLeafRoute(googleCallbackRoute)],
  },
  {
    path: ":language",
    element: <LocaleBoundary />,
    children: [
      {
        element: <RootLayout />,
        errorElement: <RouteErrorPage />,
        children: buildConfiguredRoutes(appRoutes),
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);

export const AppRouter: FC = () => <RouterProvider router={router} />;

export { RequireAuth, RequirePolicy } from "./config/route-guards";
