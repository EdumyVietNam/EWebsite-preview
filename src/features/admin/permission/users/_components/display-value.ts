export const displayValue = (
  value: string | number | null | undefined,
) =>
  value === null || value === undefined || String(value).trim() === ""
    ? "-"
    : String(value);
