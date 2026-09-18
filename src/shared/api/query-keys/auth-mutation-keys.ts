const root = ['auth', 'mutations'] as const

export const authMutationKeys = {
  all: root,
  register: () => [...root, 'register'] as const,
  login: () => [...root, 'login'] as const,
  googleAuthUrl: () => [...root, 'google', 'authorization-url'] as const,
  googleLogin: () => [...root, 'google', 'login'] as const,
  forgotPassword: () => [...root, 'forgot-password'] as const,
  resetPassword: () => [...root, 'reset-password'] as const,
  activate: () => [...root, 'activate'] as const,
  refreshToken: () => [...root, 'refresh-token'] as const,
  logout: () => [...root, 'logout'] as const,
  changePassword: () => [...root, 'change-password'] as const,
} as const
