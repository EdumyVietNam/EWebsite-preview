import { appConfig } from "@/shared/config";
import { useAuthStore } from "@/shared/stores/auth";

/**
 * Best-effort deletion of an unsubmitted attempt when the page is really
 * going away (browser back, reload, tab close). `navigator.sendBeacon`
 * cannot carry an Authorization header, so this uses `fetch` with
 * `keepalive`, which survives page unload. The response is intentionally
 * ignored — a second delete attempt simply 404s server-side.
 */
export const abandonAttemptBeacon = (attemptId: number) => {
  if (attemptId <= 0) return;
  const accessToken = useAuthStore.getState().accessToken;
  if (!accessToken) return;
  try {
    void fetch(
      `${appConfig.api.course}/api/v2/ExamAttempt/${attemptId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
        keepalive: true,
      },
    );
  } catch {
    // The page is unloading; nothing left to do.
  }
};
