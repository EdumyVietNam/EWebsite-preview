import { appConfig } from "@/shared/config";
import { useAuthStore } from "@/shared/stores/auth";
import type { ExamAnswers } from "./use-exam-answers";

/** Draft payload, skipping unanswered questions (BE treats null as unselect). */
export const toSaveProgressPayload = (answers: ExamAnswers) => ({
  answers: Object.entries(answers)
    .filter(
      (entry): entry is [string, number] =>
        entry[1] !== null && entry[1] !== undefined,
    )
    .map(([questionId, selectedOptionId]) => ({
      questionId: Number(questionId),
      selectedOptionId,
    })),
});

/**
 * Best-effort draft save when the page is really going away (reload, tab
 * close). `navigator.sendBeacon` cannot carry an Authorization header, so this
 * uses `fetch` with `keepalive`. Fire-and-forget: the debounced autosave
 * already covers the common case.
 */
export const saveProgressBeacon = (attemptId: number, answers: ExamAnswers) => {
  if (attemptId <= 0) return;
  const accessToken = useAuthStore.getState().accessToken;
  if (!accessToken) return;
  try {
    void fetch(
      `${appConfig.api.course}/api/v2/ExamAttempt/${attemptId}/answers`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toSaveProgressPayload(answers)),
        keepalive: true,
      },
    );
  } catch {
    // The page is unloading; nothing left to do.
  }
};
