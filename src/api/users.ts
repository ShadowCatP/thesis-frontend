import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiFetch } from './client';
import { toFormData } from '#/lib/utils';
import { streamKeys } from './streams';

export const userKeys = {
  all: ['users'] as const,
  current: () => [...userKeys.all, 'me'] as const,
  colors: () => [...userKeys.all, 'colors'] as const,
};

export type UpdateUserDto = {
  username?: string;
  avatar?: File;
  color?: string;
};
export type User = {
  id: string;
  username: string;
  avatarUrl: string | null;
  color: string;
  isAdmin: boolean;
};

export const updateUser = (data: UpdateUserDto) =>
  apiFetch<User>('/users/me', { method: 'PATCH', body: toFormData(data) });

export const deleteUser = () =>
  apiFetch<void>('/users/me', { method: 'DELETE' });

export const followUser = (userId: string) =>
  apiFetch<void>(`/users/${userId}/follow`, { method: 'POST' });

export const unfollowUser = (userId: string) =>
  apiFetch<void>(`/users/${userId}/follow`, { method: 'DELETE' });

export const getUsersColors = () => apiFetch<string[]>('/users/colors');

export const getUsersColorsOptions = () =>
  queryOptions({ queryKey: userKeys.colors(), queryFn: getUsersColors });

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userKeys.current() }),
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.clear();
      window.location.assign('/login');
    },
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

export const useUserColors = () => useQuery(getUsersColorsOptions());
