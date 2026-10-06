const root = ['course', 'mutations'] as const
const resource = (name: string) => [...root, name] as const

export const courseMutationKeys = {
  all: root,
  certificates: {
    getMyCourseCertificatePdf: () => [...resource('certificates'), 'my-course-pdf'] as const,
    generate: () => [...resource('certificates'), 'generate'] as const,
    delete: () => [...resource('certificates'), 'delete'] as const,
  },
  courseComments: {
    create: () => [...resource('course-comments'), 'create'] as const,
    update: () => [...resource('course-comments'), 'update'] as const,
    delete: () => [...resource('course-comments'), 'delete'] as const,
  },
  courses: {
    create: () => [...resource('courses'), 'create'] as const,
    addToCart: () => [...resource('courses'), 'add-to-cart'] as const,
    update: () => [...resource('courses'), 'update'] as const,
    changeStatus: () => [...resource('courses'), 'change-status'] as const,
    delete: () => [...resource('courses'), 'delete'] as const,
    disable: () => [...resource('courses'), 'disable'] as const,
    uploadVideo: () => [...resource('courses'), 'upload-video'] as const,
    uploadThumbnail: () => [...resource('courses'), 'upload-thumbnail'] as const,
    uploadDocument: () => [...resource('courses'), 'upload-document'] as const,
    approve: () => [...resource('courses'), 'approve'] as const,
    reject: () => [...resource('courses'), 'reject'] as const,
    setActivation: () => [...resource('courses'), 'set-activation'] as const,
  },
  courseProgress: {
    completeSection: () =>
      [...resource('course-progress'), 'complete-section'] as const,
  },
  enrollments: {
    removeCartItem: () =>
      [...resource('enrollments'), 'remove-cart-item'] as const,
  },
  examAttempts: {
    delete: () => [...resource('exam-attempts'), 'delete'] as const,
    saveProgress: () => [...resource('exam-attempts'), 'save-progress'] as const,
  },
  examComments: {
    create: () => [...resource('exam-comments'), 'create'] as const,
    update: () => [...resource('exam-comments'), 'update'] as const,
    delete: () => [...resource('exam-comments'), 'delete'] as const,
  },
  exams: {
    create: () => [...resource('exams'), 'create'] as const,
    addToCart: () => [...resource('exams'), 'add-to-cart'] as const,
    downloadTemplate: () =>
      [...resource('exams'), 'download-template'] as const,
    importQuestions: () =>
      [...resource('exams'), 'import-questions'] as const,
    moveQuestion: () => [...resource('exams'), 'move-question'] as const,
    createPaper: () => [...resource('exams'), 'create-paper'] as const,
    submit: () => [...resource('exams'), 'submit'] as const,
    delete: () => [...resource('exams'), 'delete'] as const,
    update: () => [...resource('exams'), 'update'] as const,
    changeStatus: () => [...resource('exams'), 'change-status'] as const,
    disable: () => [...resource('exams'), 'disable'] as const,
    downloadDocxTemplate: () =>
      [...resource('exams'), 'download-docx-template'] as const,
    importQuestionsFromWord: () =>
      [...resource('exams'), 'import-questions-from-word'] as const,
    approve: () => [...resource('exams'), 'approve'] as const,
    reject: () => [...resource('exams'), 'reject'] as const,
    setActivation: () => [...resource('exams'), 'set-activation'] as const,
  },
  lessons: {
    create: () => [...resource('lessons'), 'create'] as const,
    update: () => [...resource('lessons'), 'update'] as const,
    changeStatus: () => [...resource('lessons'), 'change-status'] as const,
    delete: () => [...resource('lessons'), 'delete'] as const,
  },
  questions: {
    create: () => [...resource('questions'), 'create'] as const,
    createOrUpdate: () =>
      [...resource('questions'), 'create-or-update'] as const,
    update: () => [...resource('questions'), 'update'] as const,
    delete: () => [...resource('questions'), 'delete'] as const,
  },
  sections: {
    create: () => [...resource('sections'), 'create'] as const,
    update: () => [...resource('sections'), 'update'] as const,
    changeStatus: () => [...resource('sections'), 'change-status'] as const,
    delete: () => [...resource('sections'), 'delete'] as const,
  },
} as const
