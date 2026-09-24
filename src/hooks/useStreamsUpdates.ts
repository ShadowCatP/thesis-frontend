import { streamKeys } from '#/api/streams';
import type {
  FollowedStream,
  PublicStream,
  RecommendedStream,
} from '#/api/streams';
import { streamsSocket } from '#/lib/socket';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

type StreamUpdate = { streamId: string; isLive: boolean };

export const useStreamsUpdates = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleStreamUpdate = (updates: StreamUpdate[]) => {
      for (const { streamId, isLive } of updates) {
        queryClient.setQueryData<PublicStream[]>(streamKeys.list(), (old) =>
          old?.map((s) => (s.id === streamId ? { ...s, isLive } : s)),
        );
        queryClient.setQueryData<PublicStream>(
          streamKeys.detail(streamId),
          (old) => (old ? { ...old, isLive } : old),
        );
        queryClient.setQueryData<FollowedStream[]>(
          streamKeys.followed(),
          (old) => old?.map((s) => (s.id === streamId ? { ...s, isLive } : s)),
        );
        queryClient.setQueryData<RecommendedStream>(
          streamKeys.recommended(),
          (old) => (old && old.id === streamId ? { ...old, isLive } : old),
        );
      }
      queryClient.invalidateQueries({ queryKey: streamKeys.recommended() });
    };

    streamsSocket.on('stream:update', handleStreamUpdate);
    if (!streamsSocket.connected) streamsSocket.connect();

    return () => {
      streamsSocket.off('stream:update', handleStreamUpdate);
    };
  }, [queryClient]);
};
