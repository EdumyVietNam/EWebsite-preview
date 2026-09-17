import { jwtDecode, type JwtPayload } from "jwt-decode";
import { AuthRole, type JwtClaims } from "./types";

const ASP_NET_ROLE_CLAIM =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

interface RawJwtClaims extends JwtPayload {
  role?: unknown;
  roles?: unknown;
  [ASP_NET_ROLE_CLAIM]?: unknown;
}

const knownRoles = new Set<AuthRole>(Object.values(AuthRole));

const toRoleValues = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : value === undefined ? [] : [value];

export const decodeAccessToken = (token: string): JwtClaims | null => {
  try {
    const claims = jwtDecode<RawJwtClaims>(token);
    if (!claims.sub || typeof claims.exp !== "number") return null;

    const roles = [
      ...toRoleValues(claims.role),
      ...toRoleValues(claims.roles),
      ...toRoleValues(claims[ASP_NET_ROLE_CLAIM]),
    ].filter(
      (role): role is AuthRole =>
        typeof role === "string" && knownRoles.has(role as AuthRole),
    );

    return {
      userId: claims.sub,
      expiresAt: claims.exp,
      roles: [...new Set(roles)],
    };
  } catch {
    return null;
  }
};

export const isAccessTokenFresh = (
  claims: JwtClaims,
  now = Date.now(),
  clockSkewMs = 30_000,
) => claims.expiresAt * 1_000 > now + clockSkewMs;
