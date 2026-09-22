import type { RefreshTokenResponse } from "@/entities/dtos/refresh-token-response";
import { authApi } from "@/entities/apis/authen-module/auth.api";
import { profileApi } from "@/entities/apis/system-module/profile.api";
import { decodeAccessToken, isAccessTokenFresh } from "@/shared/auth/jwt";
import { type CurrentUser } from "@/shared/auth/types";
import {
  getAccessToken,
  useAuthStore,
  type AuthTokens,
} from "@/shared/stores/auth";

type RefreshSession = (refreshToken: string) => Promise<RefreshTokenResponse>;
type LoadCurrentUser = () => Promise<CurrentUser>;

const refreshSession: RefreshSession = (refreshToken) =>
  authApi.refreshToken({ refreshToken });

const loadCurrentUser: LoadCurrentUser = () => profileApi.getCurrent();

const establishSession = async (
  tokens: AuthTokens,
  loadUser: LoadCurrentUser,
) => {
  useAuthStore.getState().stageTokens(tokens, "refreshing");
  if (!getAccessToken()) throw new Error("Access token is invalid");

  const currentUser = await loadUser();
  useAuthStore.getState().completeAuthentication(currentUser);
};

export const initializeAuthSession = async (
  refresh: RefreshSession = refreshSession,
  loadUser: LoadCurrentUser = loadCurrentUser,
) => {
  const state = useAuthStore.getState();
  const claims = state.accessToken
    ? decodeAccessToken(state.accessToken)
    : null;

  if (state.accessToken && claims && isAccessTokenFresh(claims)) {
    try {
      await establishSession(
        {
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
        },
        loadUser,
      );
    } catch {
      useAuthStore.getState().clearTokens();
    }
    return;
  }

  if (!state.refreshToken) {
    state.clearTokens();
    return;
  }

  state.setSessionStatus("refreshing");

  try {
    const response = await refresh(state.refreshToken);
    if (!response.accessToken) throw new Error("Refresh response has no token");

    await establishSession(
      {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
      },
      loadUser,
    );
  } catch {
    useAuthStore.getState().clearTokens();
  }
};

let initializationPromise: Promise<void> | null = null;

export const ensureAuthSession = (
  refresh?: RefreshSession,
  loadUser?: LoadCurrentUser,
) => {
  if (!initializationPromise) {
    initializationPromise = initializeAuthSession(refresh, loadUser).finally(
      () => {
        initializationPromise = null;
      },
    );
  }

  return initializationPromise;
};
