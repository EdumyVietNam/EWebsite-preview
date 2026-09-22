import type { BaseEntity } from '@/shared/types/base-entity'
import type { Exam } from './exam.type'

/** Backend: CAT_ExamCategory. */
export interface ExamCategory extends BaseEntity {
  parentId: number | null
  parent: ExamCategory | null
  children: ExamCategory[]
  exams: Exam[]
}
