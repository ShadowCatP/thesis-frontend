import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiFetch, API_BASE_URL } from './client';

export type RecordingStatus =
  | { available: false }
  | { available: true; startedAt: string; endedAt: string; expiresAt: string };

export const recordingKeys = {
  mine: () => ['recordings', 'me'] as const,
};

export const getMyRecording = () => apiFetch<RecordingStatus>('/recordings/me');

export const getMyRecordingOptions = () =>
  queryOptions({
    queryKey: recordingKeys.mine(),
    queryFn: getMyRecording,
    refetchInterval: 30_000,
  });

export const useMyRecording = () => useQuery(getMyRecordingOptions());

export const recordingDownloadUrl = `${API_BASE_URL}/recordings/me/download`;
