import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createLoss,
  createProfit,
  deleteLoss,
  deleteProfit,
  getLosses,
  getProfits,
  updateLoss,
  updateProfit,
  type ProfitLossDeleteResponse,
  type ProfitLossPayload,
  type ProfitLossResponse,
} from '@/api/profit-loss';

export const profitLossQueryKeys = {
  all: ['profit-loss'] as const,
  profits: ['profits'] as const,
  losses: ['losses'] as const,
};

export const useGetProfits = () =>
  useQuery({ queryKey: profitLossQueryKeys.profits, queryFn: getProfits });

export const useGetLosses = () =>
  useQuery({ queryKey: profitLossQueryKeys.losses, queryFn: getLosses });

export const useCreateProfit = () => {
  const queryClient = useQueryClient();
  return useMutation<ProfitLossResponse, Error, ProfitLossPayload>({
    mutationFn: createProfit,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profitLossQueryKeys.profits }),
  });
};

export const useUpdateProfit = () => {
  const queryClient = useQueryClient();
  return useMutation<ProfitLossResponse, Error, { id: string; payload: ProfitLossPayload }>({
    mutationFn: ({ id, payload }) => updateProfit(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profitLossQueryKeys.profits }),
  });
};

export const useDeleteProfit = () => {
  const queryClient = useQueryClient();
  return useMutation<ProfitLossDeleteResponse, Error, string>({
    mutationFn: deleteProfit,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profitLossQueryKeys.profits }),
  });
};

export const useCreateLoss = () => {
  const queryClient = useQueryClient();
  return useMutation<ProfitLossResponse, Error, ProfitLossPayload>({
    mutationFn: createLoss,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profitLossQueryKeys.losses }),
  });
};

export const useUpdateLoss = () => {
  const queryClient = useQueryClient();
  return useMutation<ProfitLossResponse, Error, { id: string; payload: ProfitLossPayload }>({
    mutationFn: ({ id, payload }) => updateLoss(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profitLossQueryKeys.losses }),
  });
};

export const useDeleteLoss = () => {
  const queryClient = useQueryClient();
  return useMutation<ProfitLossDeleteResponse, Error, string>({
    mutationFn: deleteLoss,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profitLossQueryKeys.losses }),
  });
};
