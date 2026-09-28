import { useState } from "react";

export const useReviewNavigation = (total: number, initial = 0) => {
  const [current, setCurrent] = useState(() =>
    total === 0 ? 0 : Math.min(Math.max(initial, 0), total - 1),
  );

  const goTo = (index: number) => {
    if (total === 0) return;
    setCurrent(Math.min(Math.max(index, 0), total - 1));
  };

  return {
    current: total === 0 ? 0 : Math.min(current, total - 1),
    total,
    goTo,
  };
};
