import type { BaseEntity } from '@/shared/types'
import type { Lesson } from './lesson.type'

export interface Article extends BaseEntity {
  lessonId: number
  lesson: Lesson | null
  content: string
}
