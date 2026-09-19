import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { toFormData } from '#/lib/utils';

export const userKeys = {
  all: ['users'] as const,
  current: () => [...userKeys.all, 'me'] as const,
};

export type UpdateUserDto = { username?: string; avatar?: File };
export type User = {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
};

export const updateUser = (data: UpdateUserDto) =>
  apiFetch<User>('/users/me', { method: 'PATCH', body: toFormData(data) });

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userKeys.current() }),
  });
};
