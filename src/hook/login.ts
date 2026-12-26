import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import {type User, type AuthResponse } from '@/schema/auth';
import { useAuth } from '@/provider/useAuth';
import { loginUser } from '@/api/login';

export const useLogin = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { login } = useAuth();

  return useMutation<AuthResponse, Error, User>({
    mutationFn: loginUser,
    onSuccess: (data) => {
      login(data.user, data.accessToken);
      queryClient.setQueryData(['currentUser'], data.user);

      navigate('/dashboard', { replace: true });
    },
  });
};
