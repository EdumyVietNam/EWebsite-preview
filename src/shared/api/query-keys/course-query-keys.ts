import type { CourseCommentPagingRequest } from '@/entities/dtos/course-comment-paging-request'
import type { CoursePagingRequest } from '@/entities/dtos/course-paging-request'
import type { ExamCommentPagingRequest } from '@/entities/dtos/exam-comment-paging-request'
import type { ExamPagingRequest } from '@/entities/dtos/exam-paging-request'
import type { QuestionPagingRequest } from '@/entities/dtos/question-paging-request'
import type { SectionPagingRequest } from '@/entities/dtos/section-paging-request'
import type { PagingRequest } from '@/shared/types/paging-request'

interface ExamAttemptFilters {
  examId?: number | null
  userId?: string | null
}

interface ExamCommentUserFilters {
  examId?: number | null
  userId: string
}

const courseRootKey = ['course'] as const

interface GlobalSearchFilters {
  keyword: string
}

export const courseQueryKeys = {
  all: courseRootKey,

  globalSearches: () => [...courseRootKey, 'global-search', 'list'] as const,
  globalSearch: (params: Readonly<GlobalSearchFilters>) =>
    [...courseQueryKeys.globalSearches(), params] as const,

  courses: () => [...courseRootKey, 'courses'] as const,
  activeCourses: () => [...courseRootKey, 'courses', 'active'] as const,
  courseLists: () => [...courseRootKey, 'courses', 'list'] as const,
  courseList: (params: Readonly<CoursePagingRequest>) =>
    [...courseRootKey, 'courses', 'list', params] as const,
  instructorCourseList: (params: Readonly<CoursePagingRequest>) =>
    [...courseRootKey, 'courses', 'instructor-list', params] as const,
  ownCourseList: (params: Readonly<CoursePagingRequest>) =>
    [...courseRootKey, 'courses', 'own-list', params] as const,
  adminCourseReviewLists: () =>
    [...courseRootKey, 'courses', 'admin-review', 'list'] as const,
  adminCourseReviewList: (params: Readonly<CoursePagingRequest>) =>
    [...courseQueryKeys.adminCourseReviewLists(), params] as const,
  adminCourseReviewDetail: (courseId: number) =>
    [...courseRootKey, 'courses', 'admin-review', 'detail', courseId] as const,
  adminCourseCreators: (params: Readonly<{ keyword?: string | null; take?: number | null }> = {}) =>
    [...courseRootKey, 'courses', 'admin-creators', { keyword: params.keyword ?? null, take: params.take ?? null }] as const,
  courseDetails: () => [...courseRootKey, 'courses', 'detail'] as const,
  courseDetail: (courseId: number) =>
    [...courseRootKey, 'courses', 'detail', courseId] as const,
  courseDetailForViewer: (courseId: number, viewerId: string | null) =>
    [...courseQueryKeys.courseDetail(courseId), viewerId] as const,
  instructorCourseDetail: (courseId: number) =>
    [...courseRootKey, 'courses', 'instructor-detail', courseId] as const,
  courseReadiness: (courseId: number) =>
    [...courseRootKey, 'courses', 'readiness', courseId] as const,

  courseProgresses: () => [...courseRootKey, 'course-progresses'] as const,
  courseProgress: (courseId: number) =>
    [...courseRootKey, 'course-progresses', courseId] as const,
  myCourseProgress: () =>
    [...courseRootKey, 'course-progresses', 'my'] as const,

  jobs: () => [...courseRootKey, 'jobs'] as const,
  jobProgress: (jobId: string) =>
    [...courseRootKey, 'jobs', jobId, 'progress'] as const,

  enrollments: () => [...courseRootKey, 'enrollments'] as const,
  cart: (params: {
    voucherCode?: string | null
    courseIds?: readonly number[]
    examIds?: readonly number[]
  } = {}) =>
    [
      ...courseRootKey,
      'enrollments',
      'cart',
      {
        voucherCode: params.voucherCode ?? null,
        courseIds: params.courseIds ?? null,
        examIds: params.examIds ?? null,
      },
    ] as const,

  certificates: () => [...courseRootKey, 'certificates'] as const,
  myCourseCertificates: (sessionUserId: string) =>
    [...courseRootKey, 'certificates', 'my-courses', sessionUserId] as const,
  myCertificates: () =>
    [...courseRootKey, 'certificates', 'my'] as const,
  certificateDetails: () =>
    [...courseRootKey, 'certificates', 'detail'] as const,
  certificateDetail: (certificateId: number) =>
    [...courseRootKey, 'certificates', 'detail', certificateId] as const,
  certificateVerification: (certificateNumber: string) =>
    [
      ...courseRootKey,
      'certificates',
      'verification',
      certificateNumber,
    ] as const,

  sections: () => [...courseRootKey, 'sections'] as const,
  activeSections: () => [...courseRootKey, 'sections', 'active'] as const,
  sectionLists: () => [...courseRootKey, 'sections', 'list'] as const,
  sectionList: (params: Readonly<SectionPagingRequest>) =>
    [...courseRootKey, 'sections', 'list', params] as const,
  sectionDetails: () => [...courseRootKey, 'sections', 'detail'] as const,
  sectionDetail: (sectionId: number) =>
    [...courseRootKey, 'sections', 'detail', sectionId] as const,

  lessons: () => [...courseRootKey, 'lessons'] as const,
  lessonsBySection: (sectionId: number) =>
    [...courseRootKey, 'lessons', 'section', sectionId] as const,
  lessonDetails: () => [...courseRootKey, 'lessons', 'detail'] as const,
  lessonDetail: (lessonId: number) =>
    [...courseRootKey, 'lessons', 'detail', lessonId] as const,

  questions: () => [...courseRootKey, 'questions'] as const,
  activeQuestions: () => [...courseRootKey, 'questions', 'active'] as const,
  questionLists: () => [...courseRootKey, 'questions', 'list'] as const,
  questionList: (params: Readonly<QuestionPagingRequest>) =>
    [...courseRootKey, 'questions', 'list', params] as const,
  questionDetails: () => [...courseRootKey, 'questions', 'detail'] as const,
  questionDetail: (questionId: number) =>
    [...courseRootKey, 'questions', 'detail', questionId] as const,

  exams: () => [...courseRootKey, 'exams'] as const,
  activeExams: () => [...courseRootKey, 'exams', 'active'] as const,
  examLists: () => [...courseRootKey, 'exams', 'list'] as const,
  examList: (params: Readonly<PagingRequest>) =>
    [...courseRootKey, 'exams', 'list', params] as const,
  instructorExamList: (params: Readonly<PagingRequest>) =>
    [...courseRootKey, 'exams', 'instructor-list', params] as const,
  ownExamList: (params: Readonly<PagingRequest>) =>
    [...courseRootKey, 'exams', 'own-list', params] as const,
  adminExamReviewLists: () =>
    [...courseRootKey, 'exams', 'admin-review', 'list'] as const,
  adminExamReviewList: (params: Readonly<ExamPagingRequest>) =>
    [...courseQueryKeys.adminExamReviewLists(), params] as const,
  adminExamReviewDetail: (examId: number) =>
    [...courseRootKey, 'exams', 'admin-review', 'detail', examId] as const,
  adminExamCreators: (params: Readonly<{ keyword?: string | null; take?: number | null }> = {}) =>
    [...courseRootKey, 'exams', 'admin-creators', { keyword: params.keyword ?? null, take: params.take ?? null }] as const,
  examDetails: () => [...courseRootKey, 'exams', 'detail'] as const,
  examDetail: (examId: number) =>
    [...courseRootKey, 'exams', 'detail', examId] as const,
  examDetailForViewer: (examId: number, viewerId: string | null) =>
    [...courseQueryKeys.examDetail(examId), viewerId] as const,
  instructorExamDetail: (examId: number) =>
    [...courseRootKey, 'exams', 'instructor-detail', examId] as const,
  examByCourse: (courseId: number) =>
    [...courseRootKey, 'exams', 'by-course', courseId] as const,
  examReadiness: (examId: number) =>
    [...courseRootKey, 'exams', 'readiness', examId] as const,
  examPaper: (examId: number, viewerId: string | null = null, attemptId?: number | null) =>
    [...courseRootKey, 'exams', 'paper', examId, viewerId, attemptId ?? null] as const,

  examAttempts: () => [...courseRootKey, 'exam-attempts'] as const,
  examAttemptCount: (examId: number, userId: string | null = null) =>
    [...courseRootKey, 'exam-attempts', 'count', examId, userId] as const,
  examAttemptLists: () =>
    [...courseRootKey, 'exam-attempts', 'list'] as const,
  examAttemptList: (
    params: Readonly<PagingRequest>,
    filters: Readonly<ExamAttemptFilters> = {},
  ) => [...courseRootKey, 'exam-attempts', 'list', params, filters] as const,
  examAttemptDetails: () =>
    [...courseRootKey, 'exam-attempts', 'detail'] as const,
  examAttemptDetail: (attemptId: number) =>
    [...courseRootKey, 'exam-attempts', 'detail', attemptId] as const,
  examAttemptResult: (attemptId: number) =>
    [...courseRootKey, 'exam-attempts', 'result', attemptId] as const,

  courseComments: () => [...courseRootKey, 'course-comments'] as const,
  courseCommentLists: () =>
    [...courseRootKey, 'course-comments', 'list'] as const,
  courseCommentList: (params: Readonly<CourseCommentPagingRequest>) =>
    [...courseRootKey, 'course-comments', 'list', params] as const,
  courseCommentDetails: () =>
    [...courseRootKey, 'course-comments', 'detail'] as const,
  courseCommentDetail: (commentId: number) =>
    [...courseRootKey, 'course-comments', 'detail', commentId] as const,
  courseCommentReplies: (
    commentId: number,
    params: Readonly<PagingRequest>,
  ) =>
    [
      ...courseRootKey,
      'course-comments',
      'detail',
      commentId,
      'replies',
      params,
    ] as const,

  examComments: () => [...courseRootKey, 'exam-comments'] as const,
  examCommentsByExam: (examId: number) =>
    [...courseRootKey, 'exam-comments', 'exam', examId] as const,
  examCommentsByUser: (filters: Readonly<ExamCommentUserFilters>) =>
    [...courseRootKey, 'exam-comments', 'user', filters] as const,
  examCommentLists: () =>
    [...courseRootKey, 'exam-comments', 'list'] as const,
  examCommentList: (params: Readonly<ExamCommentPagingRequest>) =>
    [...courseRootKey, 'exam-comments', 'list', params] as const,
  examCommentDetails: () =>
    [...courseRootKey, 'exam-comments', 'detail'] as const,
  examCommentDetail: (commentId: number) =>
    [...courseRootKey, 'exam-comments', 'detail', commentId] as const,
} as const
