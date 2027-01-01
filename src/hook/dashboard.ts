import { useQuery } from '@tanstack/react-query';

import { getDashboard, getDashboardCharts } from '@/api/dashboard';

export const dashboardQueryKey = ['dashboard'] as const;

export const useGetDashboard = () =>
  useQuery({
    queryKey: dashboardQueryKey,
    queryFn: getDashboard,
  });

export const dashboardChartQueryKey = ['dashboard-charts'] as const;

export const useGetDashboardCharts = (months = 12) =>
  useQuery({
    queryKey: [...dashboardChartQueryKey, months] as const,
    queryFn: () => getDashboardCharts(months),
  });
