import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiFetch, API_BASE_URL } from './client';

export type RecordingStatus =
  | { available: false }
  | {
      available: true;
      startedAt: string;
      endedAt: string;
      durationSec: number;
    };

export const recordingKeys = {
  mine: () => ['recordings', 'me'] as const,
};

export const getMyRecording = () => apiFetch<RecordingStatus>('/recordings/me');

export const getRecordingOptions = (streamId: string) =>
  queryOptions({
    queryKey: ['recordings', streamId] as const,
    queryFn: () => apiFetch<RecordingStatus>(`/recordings/${streamId}`),
    refetchInterval: (q) => (q.state.data?.available ? false : 30_000),
  });

export const useRecording = (streamId: string) =>
  useQuery(getRecordingOptions(streamId));

export const recordingVideoUrl = (streamId: string, download = false) =>
  `${API_BASE_URL}/recordings/${streamId}/video${download ? '?download=1' : ''}`;
