import type { MutationMeta } from "@tanstack/react-query";
import { getApiError } from "@/shared/api/api-error";
import { toast } from "@/shared/ui/toast/toast-store";

export const notifyFormMutationError = (
  error: unknown,
  meta: MutationMeta | undefined,
) => {
  if (!meta?.showErrorToast) return;

  const apiError = getApiError(error);
  if (apiError.kind === "cancelled") return;

  toast.error(apiError.message);
};
