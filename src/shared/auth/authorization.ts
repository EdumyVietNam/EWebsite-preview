import { AuthRole, AuthorizationPolicy, type SessionStatus } from "./types";

export const AUTHORIZATION_POLICY_ROLES: Record<
  AuthorizationPolicy,
  readonly AuthRole[]
> = {
  [AuthorizationPolicy.Public]: [],
  [AuthorizationPolicy.AdminOnly]: [AuthRole.Admin],
  [AuthorizationPolicy.AdminOrMaintainer]: [
    AuthRole.Admin,
    AuthRole.Maintainer,
  ],
  [AuthorizationPolicy.InstructorOnly]: [AuthRole.Instructor],
  [AuthorizationPolicy.AdminOrInstructor]: [
    AuthRole.Admin,
    AuthRole.Instructor,
  ],
};

export const hasRole = (roles: readonly AuthRole[], role: AuthRole) =>
  roles.includes(role);

export const hasAnyRole = (
  roles: readonly AuthRole[],
  allowedRoles: readonly AuthRole[],
) => allowedRoles.some((role) => hasRole(roles, role));

export const canAccessPolicy = (
  roles: readonly AuthRole[],
  policy: AuthorizationPolicy,
) =>
  policy === AuthorizationPolicy.Public ||
  hasAnyRole(roles, AUTHORIZATION_POLICY_ROLES[policy]);

export type RouteAccessDecision = "loading" | "allow" | "login" | "not-found";

export const getRouteAccessDecision = (
  status: SessionStatus,
  roles: readonly AuthRole[],
  policy?: AuthorizationPolicy,
): RouteAccessDecision => {
  if (policy === AuthorizationPolicy.Public) return "allow";
  if (
    status === "hydrating" ||
    status === "refreshing" ||
    status === "authenticating"
  ) {
    return "loading";
  }
  if (status === "anonymous") return "login";
  if (policy && !canAccessPolicy(roles, policy)) return "not-found";
  return "allow";
};

export const resolveDefaultLandingPath = (roles: readonly AuthRole[]) => {
  if (
    hasAnyRole(roles, [AuthRole.Admin, AuthRole.Maintainer])
  ) {
    return "/system-admin";
  }
  if (hasRole(roles, AuthRole.Instructor)) return "/instructor-panel";
  return "/";
};
