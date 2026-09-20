import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { apiFetch } from './client';
import { userKeys } from './users';
import type { User } from './users';

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
};

export const login = (payload: LoginPayload) =>
  apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const register = (payload: RegisterPayload) =>
  apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const logout = () =>
  apiFetch('/auth/logout', {
    method: 'POST',
  });

export const getCurrentUser = () => apiFetch<User>('/users/me');

export const getCurrentUserOptions = () =>
  queryOptions({
    queryKey: userKeys.current(),
    queryFn: getCurrentUser,
    retry: false,
  });

export const useLogin = () => useMutation({ mutationFn: login });
export const useRegister = () => useMutation({ mutationFn: register });
export const useLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
      navigate({ to: '/auth/login' });
    },
  });
};
export const useCurrentUser = () => useQuery(getCurrentUserOptions());
