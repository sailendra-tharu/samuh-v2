import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { type AuthResponse, type LoginFormValues } from '@/schema/auth';
import { useAuth } from '@/provider/useAuth';
import { loginUser } from '@/api/login';

type AuthenticatedResponse = AuthResponse & { token: string };

export const useLogin = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { login } = useAuth();

  return useMutation<AuthenticatedResponse, Error, LoginFormValues>({
    mutationFn: async (credentials) => {
      const data = await loginUser(credentials);
      const token = data.accessToken?.trim() || data.access_token?.trim() || data.token?.trim();

      if (!token) {
        throw new Error("Login response did not include an access token.");
      }

      return { ...data, token };
    },
    onSuccess: (data) => {
      login(data.user, data.token);
      queryClient.setQueryData(['currentUser'], data.user);

      navigate('/dashboard', { replace: true });
    },
  });
};
