import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiFetch } from './client';

export type Moderator = {
  user: { id: string; username: string; avatarUrl: string | null };
};

export const moderationKeys = {
  list: (streamId: string) => ['streams', streamId, 'moderators'] as const,
};

export const getModerators = (streamId: string) =>
  apiFetch<Moderator[]>(`/streams/${streamId}/moderators`);

export const getModeratorsOptions = (streamId: string) =>
  queryOptions({
    queryKey: moderationKeys.list(streamId),
    queryFn: () => getModerators(streamId),
  });

export const useModerators = (streamId: string) =>
  useQuery(getModeratorsOptions(streamId));

export const useAddModerator = (streamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (username: string) =>
      apiFetch(`/streams/${streamId}/moderators`, {
        method: 'POST',
        body: JSON.stringify({ username }),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: moderationKeys.list(streamId),
      }),
  });
};

export const useRemoveModerator = (streamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      apiFetch(`/streams/${streamId}/moderators/${userId}`, {
        method: 'DELETE',
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: moderationKeys.list(streamId),
      }),
  });
};
