import { QueryClient, MutationCache } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Data stays fresh for 5 minutes (no redundant refetches)
      gcTime: 1000 * 60 * 10,   // Unused cache stays in memory for 10 minutes
      retry: 1,                 // Retry failed GET requests once before showing error
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,                 // Never auto-retry POST/PUT/DELETE requests
    },
  },
  // Automatically invalidate queries when mutations specify `meta: { invalidates: [...] }`
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      if (mutation.meta?.invalidates) {
        queryClient.invalidateQueries({
          queryKey: mutation.meta.invalidates as unknown[],
        });
      }
    },
  }),
});
