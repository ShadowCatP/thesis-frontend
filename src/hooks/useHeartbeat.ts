import { viewerSessionId } from '#/lib/auth';
import { streamsSocket } from '#/lib/socket';
import { useEffect } from 'react';

const HEARTBEAT_INTERVAL_MS = 15_000;

export const useViewerHeartbeat = (streamId?: string) => {
  useEffect(() => {
    if (!streamId) return;

    const heartbeat = { streamId, sessionId: viewerSessionId };
    const sendHeartbeat = () => {
      if (streamsSocket.connected) streamsSocket.emit('heartbeat', heartbeat);
    };

    if (!streamsSocket.connected) streamsSocket.connect();
    if (streamsSocket.connected) sendHeartbeat();
    streamsSocket.on('connect', sendHeartbeat);
    const interval = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
    return () => {
      if (streamsSocket.connected) {
        streamsSocket.emit('viewerDisconnect', heartbeat);
      }
      streamsSocket.off('connect', sendHeartbeat);
      clearInterval(interval);
    };
  }, [streamId]);
};
