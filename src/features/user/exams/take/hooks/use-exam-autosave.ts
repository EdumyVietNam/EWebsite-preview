import { useEffect, useRef, useState, type RefObject } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { examAttemptMutationOptions } from "@/entities/queries/course-module/exam-attempt.query";
import { courseQueryKeys } from "@/shared/api/query-keys/course-query-keys";
import {
  saveProgressBeacon,
  toSaveProgressPayload,
} from "./save-progress-beacon";
import type { ExamAnswers } from "./use-exam-answers";

const AUTOSAVE_DEBOUNCE_MS = 2500;

const snapshotOf = (answers: ExamAnswers) =>
  JSON.stringify(toSaveProgressPayload(answers));

interface UseExamAutosaveParams {
  examId: number;
  attemptId: number;
  viewerId: string | null;
  answers: ExamAnswers;
  submittedRef: RefObject<boolean>;
}

/**
 * Persists draft answers so a lost connection, reload or closed tab never
 * loses work. Debounced PUT on every change, a keepalive beacon on real page
 * unload, and a final beacon plus paper-cache drop on SPA unmount (browser
 * back fires no unload events and the paper cache is Infinity). Idempotent
 * and skips identical snapshots.
 */
export const useExamAutosave = ({
  examId,
  attemptId,
  viewerId,
  answers,
  submittedRef,
}: UseExamAutosaveParams) => {
  const queryClient = useQueryClient();
  const saveMutation = useMutation(examAttemptMutationOptions.saveProgress());
  const latestRef = useRef(answers);
  const savedRef = useRef("");
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  useEffect(() => {
    latestRef.current = answers;
  }, [answers]);

  useEffect(() => {
    if (attemptId <= 0 || submittedRef.current) return;
    const snapshot = snapshotOf(answers);
    if (snapshot === savedRef.current) return;
    // Skip the initial empty state; nothing to persist yet.
    if (savedRef.current === "" && snapshot === '{"answers":[]}') return;
    const timerId = window.setTimeout(() => {
      // Re-check at fire time: a submit may have started during the debounce
      // window, and PUT answers must not race the final POST SubmitExam.
      if (submittedRef.current) return;
      savedRef.current = snapshot;
      saveMutation.mutate(
        {
          attemptId,
          payload: toSaveProgressPayload(answers),
        },
        { onSuccess: () => setLastSavedAt(Date.now()) },
      );
    }, AUTOSAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, attemptId]);

  useEffect(() => {
    const handlePageHide = () => {
      if (
        submittedRef.current ||
        snapshotOf(latestRef.current) === savedRef.current
      ) {
        return;
      }
      savedRef.current = snapshotOf(latestRef.current);
      saveProgressBeacon(attemptId, latestRef.current);
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [attemptId, submittedRef]);

  useEffect(() => {
    return () => {
      // SPA back / in-app navigate: persist the final draft and drop the
      // Infinity paper cache so re-entry refetches through CreatePaper
      // (Start spawns new, Continue resumes by attemptId). Skipped after submit.
      // Intentionally reads the ref at cleanup time to see the latest flag.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      if (submittedRef.current) return;
      const current = latestRef.current;
      if (snapshotOf(current) !== savedRef.current) {
        saveProgressBeacon(attemptId, current);
      }
      void queryClient.removeQueries({
        // Prefix key: drops every paper variant for this exam + viewer
        // (Start with attempt null and Continue by attemptId) so re-entry
        // refetches through CreatePaper.
        queryKey: [...courseQueryKeys.exams(), "paper", examId, viewerId],
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId]);

  return {
    saveNow: () =>
      saveMutation.mutate({
        attemptId,
        payload: toSaveProgressPayload(latestRef.current),
      }),
    isSaving: saveMutation.isPending,
    lastSavedAt,
  };
};
