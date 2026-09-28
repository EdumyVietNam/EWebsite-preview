export const MIN_EXAM_PRICE = 10000;

export type ExamPromotionError = "notAllowed" | "invalid";

export const validateExamPromotion = (
  price: unknown,
  value: unknown,
): ExamPromotionError | null => {
  if (value === null || value === undefined) return null;
  const numericPrice = Number(price);
  if (Number.isFinite(numericPrice) && numericPrice <= MIN_EXAM_PRICE) {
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
