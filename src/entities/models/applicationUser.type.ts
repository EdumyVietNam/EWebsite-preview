import type { Gender, GeneralStatus } from '@/shared/constants'
import type { ISODateString } from '@/shared/types/iso-date-string'
import type { Certificate } from './certificate.type'
import type { ChatMessage } from './chatMessage.type'
import type { Conversation } from './conversation.type'
import type { Course } from './course.type'
import type { CourseComment } from './courseComment.type'
import type { Enrollment } from './enrollment.type'
import type { Exam } from './exam.type'
import type { ExamAttempt } from './examAttempt.type'
import type { ExamComment } from './examComment.type'
import type { ExamEnrollment } from './examEnrollment.type'
import type { InstructorRequest } from './instructorRequest.type'
import type { Level } from './level.type'
import type { Occupation } from './occupation.type'
import type { Province } from './province.type'
import type { Question } from './question.type'
import type { UserActionToken } from './userActionToken.type'
import type { UserDocument } from './userDocument.type'
import type { UserNotification } from './userNotification.type'
import type { UserVoucher } from './userVoucher.type'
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
