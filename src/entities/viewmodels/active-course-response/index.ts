/** Backend: CourseManagement ActiveCourseVM. */
export interface ActiveCourseResponse {
  courseId: number
  title: string
  progress: number
  thumbnailUrl: string | null
  totalSections: number
  completedSections: number
}
