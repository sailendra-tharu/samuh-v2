
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createLoan,
  deleteLoan,
  getAllLoans,
  getLoans,
  updateLoan,
  type LoanDeleteResponse,
  type LoanPayload,
  type LoanResponse,
  type PaginatedLoanResponse,
} from '@/api/loans';

export const loanQueryKeys = {
  all: ['loans'] as const,
  list: (page: number, limit: number) =>
    [...loanQueryKeys.all, page, limit] as const,
};

export const useGetLoans = (page = 1, limit = 10) =>
  useQuery<PaginatedLoanResponse, Error>({
    queryKey: loanQueryKeys.list(page, limit),
    queryFn: () => getLoans(page, limit),
  });

export const useGetAllLoans = () =>
  useQuery({
    queryKey: [...loanQueryKeys.all, 'all-pages'],
    queryFn: () => getAllLoans(100),
  });

export const useCreateLoan = () => {
  const queryClient = useQueryClient();

  return useMutation<LoanResponse, Error, LoanPayload>({
    mutationFn: createLoan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: loanQueryKeys.all });
    },
  });
};

export const useUpdateLoan = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LoanResponse,
    Error,
    { id: string; loanData: LoanPayload }
  >({
    mutationFn: ({ id, loanData }) => updateLoan(id, loanData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: loanQueryKeys.all });
    },
  });
};

export const useDeleteLoan = () => {
  const queryClient = useQueryClient();

  return useMutation<LoanDeleteResponse, Error, string>({
    mutationFn: deleteLoan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: loanQueryKeys.all });
    },
  });
};
