import type { SystemResourceResponse } from '../system-resource-response'

/** Backend: SystemManagement LessonVM. */
export interface SystemLessonResponse {
  id: number
  title: string
  sectionId: number
  resources: SystemResourceResponse[]
}
