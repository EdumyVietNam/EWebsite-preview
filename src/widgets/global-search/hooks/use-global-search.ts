import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchQueryOptions } from "@/entities/queries/course-module/search.query";
import { getApiError } from "@/shared/api/api-error";

const SEARCH_DEBOUNCE_MS = 350;
export type GlobalSearchState = "initial" | "typing" | "loading" | "results" | "empty" | "error";

export const useGlobalSearch = (isOpen: boolean) => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const keyword = searchInput.trim();
  const isDebouncing = keyword.length > 0 && keyword !== debouncedKeyword;

  useEffect(() => {
    if (keyword === debouncedKeyword) return;
    const timeout = window.setTimeout(() => setDebouncedKeyword(keyword), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [keyword, debouncedKeyword]);

  // Switch away from the old key immediately while typing/closed. The old
  // observer is removed and its consumed AbortSignal cancels obsolete requests.
  const activeKeyword = isOpen && !isDebouncing ? keyword : "";
  const query = useQuery(searchQueryOptions.search({ keyword: activeKeyword }));
  const isCancelled = query.isError && getApiError(query.error).kind === "cancelled";
  const state: GlobalSearchState = keyword.length === 0 || !isOpen || isCancelled
    ? "initial"
    : isDebouncing
      ? "typing"
      : query.isPending || query.isFetching
        ? "loading"
        : query.isError
          ? "error"
          : query.data?.length
            ? "results"
            : "empty";

  const changeInput = (value: string) => {
    setSearchInput(value);
    if (value.trim().length === 0) setDebouncedKeyword("");
  };

  const reset = () => {
    setSearchInput("");
    setDebouncedKeyword("");
  };

  return {
    searchInput,
    changeInput,
    reset,
    state,
    results: state === "results" ? (query.data ?? []) : [],
    error: query.error,
    retry: () => {
      if (activeKeyword.length > 0) void query.refetch();
    },
  };
};
