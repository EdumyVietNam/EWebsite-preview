import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  examAttemptMutationOptions,
  examAttemptQueryOptions,
} from "@/entities/queries/course-module/exam-attempt.query";

const STALE_GRACE_MINUTES = 5;

interface UseStaleAttemptCleanupParams {
  examId: number;
  currentAttemptId: number | null;
  durationMinutes: number;
}

/**
 * Safety net for abandon deletes that never reached the backend (closed tab
 * killed the beacon, 403s, crashes). Once the fresh paper is ready, any OTHER
 * still-open attempt of mine for this exam whose timer could no longer be
 * alive (started before duration + grace) is deleted. Fresh opens are left
 * alone — they may belong to another live tab.
 */
export const useStaleAttemptCleanup = ({
  examId,
  currentAttemptId,
  durationMinutes,
}: UseStaleAttemptCleanupParams) => {
  const queryClient = useQueryClient();
  const cleanedRef = useRef<ReadonlySet<number>>(new Set());
  const attemptsQuery = useQuery({
    ...examAttemptQueryOptions.pagination({
      paging: { pageNumber: 1, pageSize: 50 },
      filters: { examId },
    }),
    enabled: examId > 0 && currentAttemptId !== null,
  });
  const deleteMutation = useMutation(
    examAttemptMutationOptions.delete(queryClient),
  );

  useEffect(() => {
    if (currentAttemptId === null || !attemptsQuery.data) return;
    const cutoff =
      Date.now() - (durationMinutes + STALE_GRACE_MINUTES) * 60_000;
    for (const attempt of attemptsQuery.data.records ?? []) {
      if (
        attempt.submitAt !== null ||
        attempt.id === currentAttemptId ||
        cleanedRef.current.has(attempt.id) ||
        new Date(attempt.startAt).getTime() > cutoff
      ) {
        continue;
      }
      cleanedRef.current = new Set(cleanedRef.current).add(attempt.id);
      deleteMutation.mutate(attempt.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptsQuery.data, currentAttemptId, durationMinutes]);
};
