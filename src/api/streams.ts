import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiFetch } from './client';

export type Stream = {
  id: string;
  userId: string;
  streamKey: string;
  title: string | null;
  isLive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PublicStream = {
  id: string;
  title: string | null;
  isLive: boolean;
  isOwner: boolean;
  user: {
    username: string;
  };
};

export type UpdateStreamDto = {
  title?: string;
};

export const getMyStream = () => apiFetch<Stream>('/streams/me');
export const getPublicStreams = () => apiFetch<PublicStream[]>('/streams');
export const getPublicStreamById = (id: string) =>
  apiFetch<PublicStream>(`/streams/${id}`);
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
export const rotateStreamKey = () =>
  apiFetch<Stream>('/streams/key/rotate', { method: 'POST' });

export const useMyStream = () => {
  return useQuery({
    queryKey: ['streams', 'me'],
    queryFn: getMyStream,
  });
};

export const getPublicStreamsOptions = () =>
  queryOptions({ queryKey: ['streams'], queryFn: getPublicStreams });

export const useStreams = () => {
  return useQuery(getPublicStreamsOptions());
};

export const useStream = (id: string) => {
  return useQuery({
    queryKey: ['streams', id],
    queryFn: () => getPublicStreamById(id),
  });
};

export const useUpdateStream = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStream,
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['streams', id] });
      queryClient.invalidateQueries({ queryKey: ['streams', 'me'] });
    },
  });
};

export const useRotateStreamKey = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rotateStreamKey,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['streams', 'me'] }),
  });
};
