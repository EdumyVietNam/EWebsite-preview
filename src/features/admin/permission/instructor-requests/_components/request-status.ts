export const InstructorRequestStatus = {
  Pending: 0,
  Approved: 1,
  Rejected: 2,
} as const;

export type InstructorRequestDecision = "approve" | "reject";
