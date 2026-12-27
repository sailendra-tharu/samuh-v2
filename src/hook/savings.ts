import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSaving,
  deleteSaving,
  getSavings,
  updateSaving,
  type SavingDeleteResponse,
  type SavingPayload,
  type SavingResponse,
} from '@/api/savings';
import type { Saving } from '@/data/savings';

export const savingQueryKeys = {
  all: ['savings'] as const,
};

export const useGetSavings = () =>
  useQuery<Saving[], Error>({
    queryKey: savingQueryKeys.all,
    queryFn: getSavings,
  });

export const useCreateSaving = () => {
  const queryClient = useQueryClient();
  return useMutation<SavingResponse, Error, SavingPayload>({
    mutationFn: createSaving,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: savingQueryKeys.all }),
  });
};

export const useUpdateSaving = () => {
  const queryClient = useQueryClient();
  return useMutation<SavingResponse, Error, { id: string; savingData: SavingPayload }>({
    mutationFn: ({ id, savingData }) => updateSaving(id, savingData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: savingQueryKeys.all }),
  });
};

export const useDeleteSaving = () => {
  const queryClient = useQueryClient();
  return useMutation<SavingDeleteResponse, Error, string>({
    mutationFn: deleteSaving,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: savingQueryKeys.all }),
  });
};
