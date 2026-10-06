import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { CreatorResponse } from "@/entities/viewmodels/creator-response";
import type { ApiCallOptions } from "@/shared/api/options";
import { AppSelect } from "@/shared/components/select/app-select";

export interface CreatorSelectRequest {
  keyword: string | null;
  take: number | null;
}

interface CreatorSelectProps {
  value: string | null;
  onChange: (creatorId: string | null, creator: CreatorResponse | null) => void;
  allLabel: string;
  placeholder?: string;
  allowClear?: boolean;
  buildQueryKey: (params: CreatorSelectRequest) => readonly unknown[];
  fetchCreators: (
    params: CreatorSelectRequest,
    options?: ApiCallOptions,
  ) => Promise<CreatorResponse[]>;
}

const CREATOR_TAKE = 50;
const CREATOR_DEBOUNCE_MS = 300;

const formatCreatorLabel = (
  creator: Pick<CreatorResponse, "creatorName" | "email" | "creatorId">,
): string => {
  const name = creator.creatorName?.trim()
    ? creator.creatorName
    : (creator.email ?? creator.creatorId);
  return creator.email && creator.creatorName?.trim()
    ? `${creator.creatorName} (${creator.email})`
    : name;
};

/** Remote creator dropdown shared by Admin review screens. Label is Name (email). */
export const CreatorSelect = ({
  value,
  onChange,
  allLabel,
  placeholder,
  allowClear = true,
  buildQueryKey,
  fetchCreators,
}: CreatorSelectProps) => {
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [snapshot, setSnapshot] = useState<CreatorResponse | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setKeyword(search.trim());
    }, CREATOR_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [search]);
  const request: CreatorSelectRequest = {
    keyword: keyword || null,
    take: CREATOR_TAKE,
  };
  const creators = useQuery({
    queryKey: buildQueryKey(request),
    queryFn: ({ signal }) => fetchCreators(request, { signal }),
    retry: false,
  });
  const selectedInList = (creators.data ?? []).find(
    (creator) => creator.creatorId === value,
  );
  const pinned =
    value != null && !selectedInList && snapshot?.creatorId === value
      ? snapshot
      : null;
  return (
    <AppSelect<string | null>
      allowClear={allowClear}
      showSearch
      value={value}
      onSearch={setSearch}
      onChange={(next) => {
        if (next == null) {
          setSnapshot(null);
          onChange(null, null);
          return;
        }
        const found =
          (creators.data ?? []).find((creator) => creator.creatorId === next) ??
          null;
        if (found) setSnapshot(found);
        onChange(next, found);
      }}
      placeholder={placeholder}
      loading={creators.isFetching}
      options={[
        { value: null as string | null, label: allLabel },
        ...(creators.data ?? []).map((creator) => ({
          value: creator.creatorId as string | null,
          label: formatCreatorLabel(creator),
        })),
        ...(pinned
          ? [
              {
                value: pinned.creatorId as string | null,
                label: formatCreatorLabel(pinned),
              },
            ]
          : []),
      ]}
    />
  );
};
