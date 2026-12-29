import { useQuery } from '@tanstack/react-query';

import { getDashboard } from '@/api/dashboard';

export const dashboardQueryKey = ['dashboard'] as const;

export const useGetDashboard = () =>
  useQuery({
    queryKey: dashboardQueryKey,
    queryFn: getDashboard,
  });
