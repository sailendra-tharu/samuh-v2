import { apiClient } from '@/lib/apiClient';

export type DashboardSummary = {
  totalMembers: number;
  totalSaving: number;
  totalLoanIssued: number;
  remainingLoan: number;
  paidLoan: number;
  activeLoan: number;
  totalProfit: number;
  investmentFunds: number;
  totalLoss: number;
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
    totalProfit: string | number;
    investmentFunds: string | number;
    totalLoss: string | number;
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
    totalProfit: Number(data.data.totalProfit) || 0,
    investmentFunds: Number(data.data.investmentFunds) || 0,
    totalLoss: Number(data.data.totalLoss) || 0,
  };
};

export type DashboardChartData = {
  month: string;
  totalCollection: number;
  saving: number;
  profit: number;
};

export const getDashboardCharts = async (months = 12): Promise<DashboardChartData[]> => {
  const { data } = await apiClient.get<{
    success: boolean;
    data: Array<{
      month: string;
      total_collection: string | number;
      saving: string | number;
      profit: string | number;
    }>;
  }>('/api/dashboard/charts', { params: { months } });

  return (data.data ?? []).map((item) => ({
    month: item.month,
    totalCollection: Number(item.total_collection) || 0,
    saving: Number(item.saving) || 0,
    profit: Number(item.profit) || 0,
  }));
};
