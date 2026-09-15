import type { Gender, GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types'
import type {
  Certificate,
  ChatMessage,
  Conversation,
  Course,
  CourseComment,
  Enrollment,
  Exam,
  ExamAttempt,
  ExamComment,
  ExamEnrollment,
  InstructorRequest,
  Level,
  Occupation,
  Province,
  Question,
  UserActionToken,
  UserDocument,
  UserNotification,
  UserVoucher,
} from './index'
import type { IdentityUser } from './identityUser.type'

/** Database shape only. Never expose passwordHash/token-related fields as an API DTO. */
export interface ApplicationUser extends IdentityUser {
  fullName: string
  avatarUrl: string | null
  dateOfBirth: ISODateString | null
  gender: Gender | null
  address: string | null
  googleId: string | null
  lastLoginAt: ISODateString | null
  createdAt: ISODateString
  updatedAt: ISODateString | null
  status: GeneralStatus
  listUserActionToken: UserActionToken[]
  provinceId: number | null
  province: Province | null
  occupationId: number | null
  occupation: Occupation | null
  levelId: number | null
  level: Level | null
  createdCourses: Course[]
  createdExams: Exam[]
  createdQuestions: Question[]
  enrollments: Enrollment[]
  examAttempts: ExamAttempt[]
  examEnrollments: ExamEnrollment[]
  userDocuments: UserDocument[]
  instructorRequests: InstructorRequest[]
  userVouchers: UserVoucher[]
  certificates: Certificate[]
  courseComments: CourseComment[]
  examComments: ExamComment[]
  userNotifications: UserNotification[]
  studentConversations: Conversation[]
  instructorConversations: Conversation[]
  sentMessages: ChatMessage[]
}
