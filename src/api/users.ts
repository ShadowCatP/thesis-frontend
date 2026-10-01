import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import { toFormData } from '#/lib/utils';
import { streamKeys } from './streams';

export const userKeys = {
  all: ['users'] as const,
  current: () => [...userKeys.all, 'me'] as const,
};

export type UpdateUserDto = { username?: string; avatar?: File };
export type User = {
  id: string;
  username: string;
  avatarUrl: string | null;
  isAdmin: boolean;
};

export const updateUser = (data: UpdateUserDto) =>
  apiFetch<User>('/users/me', { method: 'PATCH', body: toFormData(data) });

export const followUser = (userId: string) =>
  apiFetch<void>(`/users/${userId}/follow`, { method: 'POST' });

export const unfollowUser = (userId: string) =>
  apiFetch<void>(`/users/${userId}/follow`, { method: 'DELETE' });

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userKeys.current() }),
  });
};

export const useFollowUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: followUser,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: streamKeys.all }),
  });
};

export const useUnfollowUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: unfollowUser,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: streamKeys.all }),
  });
};
