import { apiFetch } from '#/api/client';
import { getSessionsId } from '#/lib/auth';
import { useEffect } from 'react';

const HEARTBEAT_INTERVAL_MS = 20_000;

export const useViewerHeartbeat = (streamId: string) => {
  useEffect(() => {
    const sendHeartbeat = () => {
      apiFetch(`/streams/${streamId}/heartbeat`, {
        method: 'POST',
        body: JSON.stringify({ sessionId: getSessionsId() }),
      }).catch(() => {});
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [streamId]);
};
