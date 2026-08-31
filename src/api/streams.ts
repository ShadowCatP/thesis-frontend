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

export const getMyStream = () => apiFetch<Stream>('/streams/me');

export const useMyStream = () => {
  return useQuery({
    queryKey: ['streams', 'me'],
    queryFn: getMyStream,
  });
};
