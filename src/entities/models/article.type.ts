import type { BaseEntity } from '@/shared/types/base-entity'
import type { Lesson } from './lesson.type'

export interface Article extends BaseEntity {
  lessonId: number
  lesson: Lesson | null
  content: string
}
