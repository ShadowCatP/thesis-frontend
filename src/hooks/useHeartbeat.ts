import { apiFetch } from '#/api/client';
import { viewerSessionId } from '#/lib/auth';
import { useEffect } from 'react';

const HEARTBEAT_INTERVAL_MS = 20_000;

export const useViewerHeartbeat = (streamId?: string) => {
  useEffect(() => {
    if (!streamId) return;

    const sendHeartbeat = () => {
      apiFetch(`/streams/${streamId}/heartbeat`, {
        method: 'POST',
        body: JSON.stringify({ sessionId: viewerSessionId }),
      }).catch(() => {});
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [streamId]);
};
