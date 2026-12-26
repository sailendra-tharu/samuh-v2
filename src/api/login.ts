import { apiClient } from '@/lib/apiClient';

import type { User, AuthResponse } from '@/schema/auth';

export const loginUser = async (
  credentials: User
): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>(
    '/api/login',
    credentials
  );

  return data;
};