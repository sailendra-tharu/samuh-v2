import { apiClient } from '@/lib/apiClient';

export type DashboardSummary = {
  totalMembers: number;
  totalSaving: number;
  totalLoanIssued: number;
  remainingLoan: number;
  paidLoan: number;
  activeLoan: number;
};

type DashboardResponse = {
  success: boolean;
  data: {
    totalMembers: string | number;
    totalSaving: string | number;
    totalLoanissued: string | number;
    totalLoan?: string | number;
    remainingLoan: string | number;
    paidLoan: string | number;
    activeLoan: string | number;
    outstandingLoan?: string | number;
  };
};

export const getDashboard = async (): Promise<DashboardSummary> => {
  const { data } = await apiClient.get<DashboardResponse>('/api/dashboard');

  return {
    totalMembers: Number(data.data.totalMembers) || 0,
    totalSaving: Number(data.data.totalSaving) || 0,
    totalLoanIssued: Number(data.data.totalLoanissued ?? data.data.totalLoan) || 0,
    remainingLoan: Number(data.data.outstandingLoan ?? data.data.remainingLoan) || 0,
    paidLoan: Number(data.data.paidLoan) || 0,
    activeLoan: Number(data.data.activeLoan) || 0,
  };
};
