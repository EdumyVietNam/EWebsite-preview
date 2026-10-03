/** CourseManagementModule GlobalSearchResultType; distinct from ExamType. */
export const GlobalSearchResultType = { Course: 0, Exam: 1 } as const;
export type GlobalSearchResultType =
  (typeof GlobalSearchResultType)[keyof typeof GlobalSearchResultType];

export interface GlobalSearchItemResponse {
  id: number;
  type: GlobalSearchResultType;
  title: string;
  thumbnailUrl: string | null;
}

/** Payload after the shared requester unwraps ResultModel once. */
export type GlobalSearchResponse = GlobalSearchItemResponse[];
