import { useEffect, useState } from "react";
import type { ISODateString } from "@/shared/types/iso-date-string";

const WARN_THRESHOLD_SEC = 300;

const remainingSeconds = (
  startAt: ISODateString,
  durationMinutes: number,
  now: number,
) =>
  Math.max(
    0,
    Math.floor(
      durationMinutes * 60 - (now - new Date(startAt).getTime()) / 1000,
    ),
  );

export const formatCountdown = (totalSeconds: number) => {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

/** Countdown derived from startAt + durationMinutes; ticks every second. */
export const useExamTimer = (
  startAt: ISODateString | null,
  durationMinutes: number,
) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (startAt === null) return;
    const timerId = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timerId);
  }, [startAt]);

  if (startAt === null) {
    return { remainingSec: 0, formatted: "00:00", isWarning: false, isExpired: false };
  }
  const remainingSec = remainingSeconds(startAt, durationMinutes, now);
  return {
    remainingSec,
    formatted: formatCountdown(remainingSec),
    isWarning: remainingSec > 0 && remainingSec < WARN_THRESHOLD_SEC,
    isExpired: remainingSec <= 0,
  };
};
