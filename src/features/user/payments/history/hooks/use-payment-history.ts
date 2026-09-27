import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { paymentOrderQueryOptions } from "@/entities/queries/payment-module/payment-order.query";
import { PAGINATION_CONFIG } from "@/shared/constants/pagination";

export const PAYMENT_HISTORY_PAGE_SIZE = PAGINATION_CONFIG.pageSize.default;

export const usePaymentHistory = () => {
  const [page, setPage] = useState(PAGINATION_CONFIG.initialPage);
  const [now, setNow] = useState(() => Date.now());
  const query = useQuery(
    paymentOrderQueryOptions.history({
      pageNumber: page,
      pageSize: PAYMENT_HISTORY_PAGE_SIZE,
    }),
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  return { page, setPage, now, query };
};
