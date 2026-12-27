import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createLoan,
  deleteLoan,
  getLoans,
  updateLoan,
  type LoanDeleteResponse,
  type LoanPayload,
  type LoanResponse,
} from '@/api/loans';
import type { Loan } from '@/data/loans';

export const loanQueryKeys = {
  all: ['loans'] as const,
};

export const useGetLoans = () =>
  useQuery<Loan[], Error>({ queryKey: loanQueryKeys.all, queryFn: getLoans });

export const useCreateLoan = () => {
  const queryClient = useQueryClient();
  return useMutation<LoanResponse, Error, LoanPayload>({
    mutationFn: createLoan,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: loanQueryKeys.all }),
  });
};

export const useUpdateLoan = () => {
  const queryClient = useQueryClient();
  return useMutation<LoanResponse, Error, { id: string; loanData: LoanPayload }>({
    mutationFn: ({ id, loanData }) => updateLoan(id, loanData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: loanQueryKeys.all }),
  });
};

export const useDeleteLoan = () => {
  const queryClient = useQueryClient();
  return useMutation<LoanDeleteResponse, Error, string>({
    mutationFn: deleteLoan,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: loanQueryKeys.all }),
  });
};
