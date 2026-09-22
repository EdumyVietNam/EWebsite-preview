import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useEffect, useState, type FC, type ReactNode } from "react";
import { AUTH_UNAUTHORIZED_EVENT } from "@/shared/api/interceptors";
import { notifyFormMutationError } from "./mutation-error-toast";

interface QueryProviderProps {
  children: ReactNode;
}

const createQueryClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        notifyFormMutationError(error, mutation.meta);
      },
    }),
    defaultOptions: {
      queries: {
        retry: 2,
        refetchOnWindowFocus: false,
        staleTime: 5 * 60 * 1000,
      },
    },
  });

export const QueryProvider: FC<QueryProviderProps> = ({ children }) => {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => {
    const clearAuthenticatedCache = () => queryClient.clear();

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, clearAuthenticatedCache);
    return () =>
      window.removeEventListener(
        AUTH_UNAUTHORIZED_EVENT,
        clearAuthenticatedCache,
      );
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
