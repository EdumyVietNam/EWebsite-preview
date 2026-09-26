export interface CourseMetadataFormValues {
  title: string;
  description?: string;
  courseTypeId: number;
  subjectCategoryId: number;
  tagId: number;
  price: number;
  promotionPrice?: number | null;
}
