import type { BaseEntity } from '@/shared/types'
import type { DocumentType } from './documentType.type'
import type { Lesson } from './lesson.type'

export interface Resource extends BaseEntity {
  lessonId: number
  lesson: Lesson | null
  url: string
  title: string
  documentTypeId: number | null
  documentType: DocumentType | null
}
