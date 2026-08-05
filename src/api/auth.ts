import { useMutation } from '@tanstack/react-query';
import { apiFetch } from './client';

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
};

export type AuthResponse = {
  accessToken: string;
};

export const login = (payload: LoginPayload) => {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const register = (payload: RegisterPayload) => {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const logout = () => {
  return apiFetch<{ success: boolean }>('/auth/logout', {
    method: 'POST',
  });
};

export const useLogin = () => {
  return useMutation({ mutationFn: login });
};

export const useRegister = () => {
  return useMutation({ mutationFn: register });
};

export const useLogout = () => {
  return useMutation({ mutationFn: logout });
};
