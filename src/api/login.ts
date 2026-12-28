import { apiClient } from '@/lib/apiClient';

import type { AuthResponse, LoginFormValues } from '@/schema/auth';

export const loginUser = async (
  credentials: LoginFormValues
): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>(
    '/api/login',
    credentials
  );

  return data;
};