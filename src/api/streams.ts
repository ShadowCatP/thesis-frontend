import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiFetch } from './client';
import type { StreamCategory } from './categories';

export type Stream = {
  id: string;
  userId: string;
  streamKey: string;
  title: string | null;
  isLive: boolean;
  isAgeRestricted: boolean;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StreamUser = {
  id: string;
  username: string;
  avatarUrl: string | null;
  color: string;
};

export type PublicStream = {
  id: string;
  title: string | null;
  thumbnailUrl: string | null;
  isLive: boolean;
  ownerId: string;
  isFollowing: boolean;
  followerCount: number;
  viewerCount: number;
  isOwner: boolean;
  isModerator: boolean;
  category: StreamCategory | null;
  user: StreamUser;
};

export type FollowedStream = {
  id: string;
  isLive: boolean;
  viewerCount: number;
  user: StreamUser;
};

export type RecommendedStream = {
  id: string;
  title: string | null;
  isLive: boolean;
  viewerCount: number;
  category: StreamCategory | null;
  user: StreamUser;
};

export type UpdateStreamDto = {
  title?: string | null;
  categoryId?: string | null;
  isAgeRestricted?: boolean | null;
};

export const streamKeys = {
  all: ['streams'] as const,
  lists: () => [...streamKeys.all, 'list'] as const,
  list: (categorySlug?: string) =>
    [...streamKeys.lists(), { category: categorySlug }] as const,
  details: () => [...streamKeys.all, 'detail'] as const,
  detail: (id: string) => [...streamKeys.details(), id] as const,
  mine: () => [...streamKeys.all, 'me'] as const,
  followed: () => [...streamKeys.list(), 'followed'] as const,
  recommended: () => [...streamKeys.all, 'recommended'] as const,
};

export const getMyStream = () => apiFetch<Stream>('/streams/me');

export const getPublicStreams = (categorySlug?: string) => {
  return apiFetch<PublicStream[]>('/streams', {
    params: { category: categorySlug },
  });
};

export const getPublicStreamById = (id: string) => {
  const stream = apiFetch<PublicStream>(`/streams/${id}`);
  return stream;
};

export const updateStream = ({
  id,
  data,
}: {
  id: string;
  data: UpdateStreamDto;
}) => {
  return apiFetch<Stream>(`/streams/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
};

export const getFollowedStreams = () =>
  apiFetch<FollowedStream[]>('/users/me/following');

export const getRecommendedStream = () =>
  apiFetch<RecommendedStream | null>('/streams/recommended');

export const rotateStreamKey = () =>
  apiFetch<Stream>('/streams/key/rotate', { method: 'POST' });

export const getMyStreamOptions = () =>
  queryOptions({ queryKey: streamKeys.mine(), queryFn: getMyStream });

export const getPublicStreamsOptions = (categorySlug?: string) =>
  queryOptions({
    queryKey: streamKeys.list(categorySlug),
    queryFn: () => getPublicStreams(categorySlug),
  });

export const getFollowedStreamsOptions = (enabled: boolean) =>
  queryOptions({
    queryKey: streamKeys.followed(),
    queryFn: getFollowedStreams,
    enabled,
  });

export const getRecommendedStreamOptions = () =>
  queryOptions({
    queryKey: streamKeys.recommended(),
    queryFn: getRecommendedStream,
    staleTime: Infinity,
  });

export const getPublicStreamByIdOptions = (id: string) =>
  queryOptions({
    queryKey: streamKeys.detail(id),
    queryFn: () => getPublicStreamById(id),
  });

export const useMyStream = () => useQuery(getMyStreamOptions());

export const useStreams = (categorySlug?: string) =>
  useQuery(getPublicStreamsOptions(categorySlug));

export const useStream = (id: string) =>
  useQuery(getPublicStreamByIdOptions(id));

export const useFollowedStreams = (enabled = true) =>
  useQuery(getFollowedStreamsOptions(enabled));

export const useRecommendedStream = () =>
  useQuery(getRecommendedStreamOptions());

export const useUpdateStream = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStream,
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: streamKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: streamKeys.mine() });
    },
  });
};

export const useRotateStreamKey = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rotateStreamKey,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: streamKeys.mine() }),
  });
};
