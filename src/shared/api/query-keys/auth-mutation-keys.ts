const root = ['auth', 'mutations'] as const

export const authMutationKeys = {
  all: root,
  register: () => [...root, 'register'] as const,
  createAccount: () => [...root, 'create-account'] as const,
  login: () => [...root, 'login'] as const,
  googleAuthUrl: () => [...root, 'google', 'authorization-url'] as const,
  googleLogin: () => [...root, 'google', 'login'] as const,
  forgotPassword: () => [...root, 'forgot-password'] as const,
  resetPassword: () => [...root, 'reset-password'] as const,
  activate: () => [...root, 'activate'] as const,
  refreshToken: () => [...root, 'refresh-token'] as const,
  logout: () => [...root, 'logout'] as const,
  changePassword: () => [...root, 'change-password'] as const,
  updateUser: () => [...root, 'users', 'update'] as const,
  createRole: () => [...root, 'roles', 'create'] as const,
  updateRole: () => [...root, 'roles', 'update'] as const,
  deleteRole: () => [...root, 'roles', 'delete'] as const,
  grantRole: () => [...root, 'roles', 'grant-one'] as const,
  grantRoles: () => [...root, 'roles', 'grant-many'] as const,
  confirmInstructor: () => [...root, 'instructor-requests', 'confirm'] as const,
  rejectInstructor: () => [...root, 'instructor-requests', 'reject'] as const,
} as const
