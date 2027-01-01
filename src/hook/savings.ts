
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createSaving,
  deleteSaving,
  getAllSavings,
  getSavings,
  updateSaving,
  type PaginatedSavingResponse,
  type SavingDeleteResponse,
  type SavingPayload,
  type SavingResponse,
} from '@/api/savings';

export const savingQueryKeys = {
  all: ['savings'] as const,
  list: (page: number, limit: number) =>
    [...savingQueryKeys.all, page, limit] as const,
};

export const useGetSavings = (page = 1, limit = 10) =>
  useQuery<PaginatedSavingResponse, Error>({
    queryKey: savingQueryKeys.list(page, limit),
    queryFn: () => getSavings(page, limit),
  });

export const useGetAllSavings = () =>
  useQuery({
    queryKey: [...savingQueryKeys.all, 'all-pages'],
    queryFn: () => getAllSavings(100),
  });

export const useCreateSaving = () => {
  const queryClient = useQueryClient();

  return useMutation<SavingResponse, Error, SavingPayload>({
    mutationFn: createSaving,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savingQueryKeys.all });
    },
  });
};

export const useUpdateSaving = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SavingResponse,
    Error,
    { id: string; savingData: SavingPayload }
  >({
    mutationFn: ({ id, savingData }) => updateSaving(id, savingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savingQueryKeys.all });
    },
  });
};

export const useDeleteSaving = () => {
  const queryClient = useQueryClient();

  return useMutation<SavingDeleteResponse, Error, string>({
    mutationFn: deleteSaving,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savingQueryKeys.all });
    },
  });
};
