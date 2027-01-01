import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createInvestment,
  deleteInvestment,
  getAllInvestments,
  updateInvestment,
  type InvestmentDeleteResponse,
  type InvestmentPayload,
  type InvestmentRecord,
  type InvestmentResponse,
} from '@/api/investments';

export const investmentQueryKeys = {
  all: ['investments'] as const,
  list: () => [...investmentQueryKeys.all, 'all-pages'] as const,
};

export const useGetInvestments = () =>
  useQuery<InvestmentRecord[], Error>({
    queryKey: investmentQueryKeys.list(),
    queryFn: () => getAllInvestments(100),
  });

export const useCreateInvestment = () => {
  const queryClient = useQueryClient();
  return useMutation<InvestmentResponse, Error, InvestmentPayload>({
    mutationFn: createInvestment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: investmentQueryKeys.all }),
  });
};

export const useUpdateInvestment = () => {
  const queryClient = useQueryClient();
  return useMutation<InvestmentResponse, Error, { id: string; payload: InvestmentPayload }>({
    mutationFn: ({ id, payload }) => updateInvestment(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: investmentQueryKeys.all }),
  });
};

export const useDeleteInvestment = () => {
  const queryClient = useQueryClient();
  return useMutation<InvestmentDeleteResponse, Error, string>({
    mutationFn: deleteInvestment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: investmentQueryKeys.all }),
  });
};
