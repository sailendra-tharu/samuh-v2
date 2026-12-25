import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router'; // or 'react-router-dom' depending on setup
import { loginUser, type LoginCredentials, type AuthResponse } from '@/api/login';
import { useAuth } from '@/provider/useAuth';

export const useLogin = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { login } = useAuth();

  return useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: loginUser,
    onSuccess: (data) => {
      login(data.user, data.accessToken);
      queryClient.setQueryData(['currentUser'], data.user);

      navigate('/dashboard', { replace: true });
    },
  });
};
