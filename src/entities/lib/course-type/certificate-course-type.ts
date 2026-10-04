// TODO(BE-contract): migrate sang flag tường minh khi BE thêm
// `CourseTypeResponse.hasCertificate: boolean` (hoặc `code` ổn định).
// Lúc đó bỏ match name, check flag thay vì 2 key dưới đây.
export function normalizeVietnamese(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function isCertificateCourseType(
  name: string | null | undefined,
): boolean {
  if (!name) return false;
  const normalized = normalizeVietnamese(name);
  if (normalized.includes("chung chi")) return true;
  return false;
}

export function isNormalCourseType(
  name: string | null | undefined,
): boolean {
  if (!name) return false;
  const normalized = normalizeVietnamese(name);
  if (normalized.includes("thong thuong")) return true;
  return false;
}
