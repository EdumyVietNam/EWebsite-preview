/**
 * The backend prefixes every question content with its order label
 * (`[Câu N]` in vi, `[Question N]` in en) for direct display. Our pages
 * already render "Câu N/M" in the card header, so the prefix is stripped to
 * avoid duplication. Only an anchored numeric prefix is removed.
 */
export const stripQuestionOrderPrefix = (content: string): string =>
  content.replace(/^\[(Câu|Question) \d+\]\s*/, "");
