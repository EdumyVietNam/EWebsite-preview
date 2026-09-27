import { getApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/components/button/button";
import { SP_CONSTANT } from "@/shared/constants/localize";
import { useTranslationCustom } from "@/shared/hooks/use-translation-custom";
import { ArrowReload02Icon, CircleWarningIcon } from "@/shared/icons";
import styles from "./api-error-state.module.scss";

export interface ApiErrorStateProps {
  error?: unknown;
  title?: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  compact?: boolean;
  className?: string;
}

export const ApiErrorState = ({
  error,
  title,
  description,
  onRetry,
  isRetrying = false,
  compact = false,
  className,
}: ApiErrorStateProps) => {
  const { t } = useTranslationCustom({
    keyPrefix: SP_CONSTANT.TRAN_KEYS_PREFIX.common,
  });
  const apiError = error == null ? null : getApiError(error);

  return (
    <section
      aria-busy={isRetrying}
      className={[styles.root, compact && styles.compact, className]
        .filter(Boolean)
        .join(" ")}
      role="alert"
    >
      <span aria-hidden="true" className={styles.icon}>
        <CircleWarningIcon focusable={false} />
      </span>
      <div className={styles.content}>
        <h2>{title ?? t("components.apiErrorState.title")}</h2>
        <p>{description ?? apiError?.message ?? t("components.apiErrorState.description")}</p>
        {apiError?.requestId && (
          <p className={styles.requestId}>
            {t("components.apiErrorState.requestId", { id: apiError.requestId })}
          </p>
        )}
        {onRetry && (
          <Button
            appearance="primary"
            className={styles.retry}
            icon={<ArrowReload02Icon aria-hidden focusable={false} />}
            loading={isRetrying}
            onClick={onRetry}
          >
            {t("components.apiErrorState.retry")}
          </Button>
        )}
      </div>
    </section>
  );
};
