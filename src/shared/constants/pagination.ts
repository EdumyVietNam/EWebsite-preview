export const PAGINATION_CONFIG = {
  initialPage: 1,
  pageSize: {
    compactCollection: 6,
    default: 10,
    examGrid: 12,
    courseGrid: 12,
    messages: 30,
  },
  pageSizeOptions: [10, 20, 50, 100],
};

export type PaginationPageSize =
  (typeof PAGINATION_CONFIG.pageSize)[keyof typeof PAGINATION_CONFIG.pageSize];
