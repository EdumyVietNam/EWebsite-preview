const root = ['system', 'mutations'] as const
const resource = (name: string) => [...root, name] as const

const createCatalogMutationKeys = (name: string) => ({
  create: () => [...resource(name), 'create'] as const,
  update: () => [...resource(name), 'update'] as const,
  delete: () => [...resource(name), 'delete'] as const,
})

export const systemMutationKeys = {
  all: root,
  instructorRequests: {
    create: () => [...resource('instructor-requests'), 'create'] as const,
    update: () => [...resource('instructor-requests'), 'update'] as const,
  },
  catalogs: {
    courseTypes: createCatalogMutationKeys('course-types'),
    documentTypes: createCatalogMutationKeys('document-types'),
    examCategories: createCatalogMutationKeys('exam-categories'),
    gradingRules: createCatalogMutationKeys('grading-rules'),
    levels: createCatalogMutationKeys('levels'),
    instructorApplicationRequirements: createCatalogMutationKeys(
      'instructor-application-requirements',
    ),
    notificationTypes: createCatalogMutationKeys('notification-types'),
    occupations: createCatalogMutationKeys('occupations'),
    provinces: {
      ...createCatalogMutationKeys('provinces'),
      seed: () => [...resource('provinces'), 'seed'] as const,
    },
    subjectCategories: createCatalogMutationKeys('subject-categories'),
    tags: createCatalogMutationKeys('tags'),
    voucherTypes: createCatalogMutationKeys('voucher-types'),
  },
  chats: {
    create: () => [...resource('chats'), 'create'] as const,
    sendMessage: () => [...resource('chats'), 'send-message'] as const,
    markRead: () => [...resource('chats'), 'mark-read'] as const,
  },
  courses: {
    delete: () => [...resource('courses'), 'delete'] as const,
  },
  exams: {
    delete: () => [...resource('exams'), 'delete'] as const,
  },
  profile: {
    update: () => [...resource('profile'), 'update'] as const,
    uploadAvatar: () => [...resource('profile'), 'upload-avatar'] as const,
    deleteUser: () => [...resource('profile'), 'delete-user'] as const,
    restoreUser: () => [...resource('profile'), 'restore-user'] as const,
    uploadDocument: () =>
      [...resource('profile'), 'upload-document'] as const,
    deleteDocument: () =>
      [...resource('profile'), 'delete-document'] as const,
  },
  notifications: {
    markAsRead: () => [...resource('notifications'), 'mark-as-read'] as const,
    markAllAsRead: () => [...resource('notifications'), 'mark-all-as-read'] as const,
  },
} as const
