import { isAxiosError } from 'axios';
import { apiClient } from '@/lib/apiClient';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  accessToken?: string; // Omit if relying strictly on HTTP-only cookies
}

export const loginUser = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  try {
    const { data } = await apiClient.post<AuthResponse>('/api/login', credentials);
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      const message = error.response?.data?.message || 'Invalid email or password';
      throw new Error(message);
    }
    throw new Error('An unexpected error occurred during login');
  }
};
