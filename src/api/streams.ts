import { useQuery } from '@tanstack/react-query';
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
};

export const getMyStream = () => apiFetch<Stream>('/streams/me');
export const getPublicStreams = () => apiFetch<PublicStream[]>('/streams');
export const getPublicStreamById = (id: string) =>
  apiFetch<PublicStream>(`/streams/${id}`);

export const useMyStream = () => {
  return useQuery({
    queryKey: ['streams', 'me'],
    queryFn: getMyStream,
  });
};

export const useStreams = () => {
  return useQuery({ queryKey: ['streams'], queryFn: getPublicStreams });
};

export const useStream = (id: string) => {
  return useQuery({
    queryKey: ['streams', id],
    queryFn: () => getPublicStreamById(id),
  });
};
