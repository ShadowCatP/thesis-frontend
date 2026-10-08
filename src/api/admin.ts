import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiFetch } from './client';

export type AdminStream = {
  id: string;
  createdAt: Date;
  streamKey: string;
  userId: string;
  title: string | null;
  isLive: boolean;
  thumbnailUrl: string | null;
  categoryId: string | null;
  updatedAt: Date;
  isBanned: boolean;
  bannedAt: string | null;
  banReason: string | null;
  user: {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    email: string;
    username: string;
    avatarUrl: string | null;
    password: string;
    refreshTokenHash: string | null;
    isAdmin: boolean;
    isTestUser: boolean;
  };
};

export type CreatedTestUser = {
  id: string;
  email: string;
  username: string;
  password: string;
  streamId: string;
};

export type TestUser = {
  id: string;
  email: string;
  username: string;
  createdAt: string;
};

export type DebugVideo = {
  id: string;
  name: string;
  storageKey: string;
  createdAt: string;
};

export const adminKeys = {
  testUsers: () => ['admin', 'test-users'] as const,
  videos: () => ['admin', 'videos'] as const,
  streams: () => ['admin', 'streams'] as const,
};

export const getAdminStreams = () => apiFetch<AdminStream[]>('admin/streams');

export const createTestUsers = (count: number) =>
  apiFetch<CreatedTestUser[]>('/admin/users/bulk', {
    method: 'POST',
    body: JSON.stringify({ count }),
  });

export const getTestUsers = () => apiFetch<TestUser[]>('/admin/users');

export const deleteTestUsers = (ids: string[]) =>
  apiFetch<void>('/admin/users', {
    method: 'DELETE',
    body: JSON.stringify({ ids }),
  });

export const banStream = (streamId: string, reason?: string) =>
  apiFetch<unknown>(`/admin/streams/${streamId}/ban`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });

export const unbanStream = (streamId: string) =>
  apiFetch<unknown>(`/admin/streams/${streamId}/ban`, {
    method: 'DELETE',
  });

export const getTestUsersOptions = () =>
  queryOptions({ queryKey: adminKeys.testUsers(), queryFn: getTestUsers });

export const useTestUsers = () => useQuery(getTestUsersOptions());

export const getAdminStreamsOptions = () =>
  queryOptions({ queryKey: adminKeys.streams(), queryFn: getAdminStreams });

export const useAdminStreams = () => useQuery(getAdminStreamsOptions());

export const useCreateTestUsers = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTestUsers,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.testUsers() }),
  });
};

export const useDeleteTestUsers = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTestUsers,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.testUsers() }),
  });
};

export const simulateViewers = (streamId: string, count: number) =>
  apiFetch<void>(`/admin/streams/${streamId}/simulate-viewers`, {
    method: 'POST',
    body: JSON.stringify({ count }),
  });

export const simulateChat = (streamId: string, count: number) =>
  apiFetch<void>(`/admin/streams/${streamId}/simulate-chat`, {
    method: 'POST',
    body: JSON.stringify({ count }),
  });

export const useSimulateViewers = () =>
  useMutation({
    mutationFn: ({ streamId, count }: { streamId: string; count: number }) =>
      simulateViewers(streamId, count),
  });

export const useSimulateChat = () =>
  useMutation({
    mutationFn: ({ streamId, count }: { streamId: string; count: number }) =>
      simulateChat(streamId, count),
  });

export const uploadDebugVideo = (name: string, file: File) => {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('file', file);
  return apiFetch<DebugVideo>('/admin/videos', {
    method: 'POST',
    body: formData,
  });
};

export const getDebugVideos = () => apiFetch<DebugVideo[]>('/admin/videos');

export const startLoopStream = (
  videoId: string,
  targetStreamId: string,
  categoryId?: string,
) =>
  apiFetch<void>(`/admin/videos/${videoId}/start-stream`, {
    method: 'POST',
    body: JSON.stringify({ targetStreamId, categoryId }),
  });

export const stopDebugStream = (streamId: string) =>
  apiFetch<void>(`/admin/streams/${streamId}/stop-debug-stream`, {
    method: 'POST',
  });

export const getDebugVideosOptions = () =>
  queryOptions({ queryKey: adminKeys.videos(), queryFn: getDebugVideos });

export const useDebugVideos = () => useQuery(getDebugVideosOptions());

export const useUploadDebugVideo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, file }: { name: string; file: File }) =>
      uploadDebugVideo(name, file),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.videos() }),
  });
};

export const useStartLoopStream = () =>
  useMutation({
    mutationFn: ({
      videoId,
      targetStreamId,
      categoryId,
    }: {
      videoId: string;
      targetStreamId: string;
      categoryId?: string;
    }) => startLoopStream(videoId, targetStreamId, categoryId),
  });

export const useStopDebugStream = () =>
  useMutation({ mutationFn: stopDebugStream });

export const useBanStream = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ streamId, reason }: { streamId: string; reason?: string }) =>
      banStream(streamId, reason),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.streams() }),
  });
};

export const useUnbanStream = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: unbanStream,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.streams() }),
  });
};
