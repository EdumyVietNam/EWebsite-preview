import { useEffect, type FC, type ReactNode } from "react";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { useAuthStore } from "@/shared/stores/auth";
import { ensureAuthSession } from "./auth-session";

interface AuthSessionProviderProps {
  children: ReactNode;
}

export const AuthSessionProvider: FC<AuthSessionProviderProps> = ({
  children,
}) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.session,
  });
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);

  useEffect(() => {
    if (hasHydrated && sessionStatus === "hydrating") {
      void ensureAuthSession();
    }
  }, [hasHydrated, sessionStatus]);

  if (
    !hasHydrated ||
    sessionStatus === "hydrating" ||
    sessionStatus === "refreshing"
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        {t("restoring")}
      </div>
    );
  }

  return children;
};
