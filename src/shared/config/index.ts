const trimTrailingSlash = (url: string) => url.replace(/\/+$/, "");

const getApiUrl = (envValue: string | undefined, fallback: string) =>
  trimTrailingSlash(envValue?.trim() || fallback);

export const appConfig = {
  api: {
    auth: getApiUrl(
      import.meta.env.VITE_AUTH_API_BASE_URL,
      "/authen-module",
    ),
    payment: getApiUrl(
      import.meta.env.VITE_PAYMENT_API_BASE_URL,
      "https://production.nhathungdev.site/payment-module",
    ),
    system: getApiUrl(
      import.meta.env.VITE_SYSTEM_API_BASE_URL,
      "https://production.nhathungdev.site/system-module",
    ),
    course: getApiUrl(
      import.meta.env.VITE_COURSE_API_BASE_URL,
      "https://production.nhathungdev.site/course-module",
    ),
    timeout: 30_000,
  },
  oauth: {
    googleRedirectUri:
      import.meta.env.VITE_GOOGLE_REDIRECT_URI?.trim() || null,
  },
} as const;
