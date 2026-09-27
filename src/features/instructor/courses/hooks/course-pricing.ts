export const MIN_COURSE_PRICE = 10000;

export type CoursePromotionError = "notAllowed" | "invalid";

export const validateCoursePromotion = (
  price: unknown,
  value: unknown,
): CoursePromotionError | null => {
  if (value === null || value === undefined) return null;
  const numericPrice = Number(price);
  if (Number.isFinite(numericPrice) && numericPrice <= MIN_COURSE_PRICE) {
    return "notAllowed";
  }
  if (
    typeof value === "number" &&
    value >= 0 &&
    Number.isFinite(numericPrice) &&
    value < numericPrice
  ) {
    return null;
  }
  return "invalid";
};
