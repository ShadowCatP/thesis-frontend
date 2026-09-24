import Hls from 'hls.js';
import type { ErrorData } from 'hls.js';
import { useEffect, useRef, useState } from 'react';

const LIVE_EDGE_THRESHOLD_SECONDS = 3;
const PLAYLIST_STALE_THRESHOLD_MS = 3_000;
export const useVideoControls = (
  src: string,
  isLive: boolean,
  isInitialMuted = false,
) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const lastLevelUpdateRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(isInitialMuted);
  const [isAtLiveEdge, setIsAtLiveEdge] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isInitialMuted;
    }
  }, [isInitialMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsReady(false);
    setIsAtLiveEdge(false);
    setIsBuffering(false);
    lastLevelUpdateRef.current = 0;

    if (!isLive) {
      video.pause();
      setIsPlaying(false);
      return;
    }

    const checkLiveEdge = () => {
      const hls = hlsRef.current;
      const target = hls?.liveSyncPosition;
      if (
        !hls ||
        lastLevelUpdateRef.current === 0 ||
        Date.now() - lastLevelUpdateRef.current > PLAYLIST_STALE_THRESHOLD_MS
      ) {
        setIsAtLiveEdge(false);
        return;
      }
      if (target == null) return;

      const behind = target - video.currentTime;
      setIsAtLiveEdge(behind <= LIVE_EDGE_THRESHOLD_SECONDS);
    };

    const handleCanPlay = () => {
      setIsReady(true);
      setIsBuffering(false);
      setIsPlaying(!video.paused);
      checkLiveEdge();
    };

    const handleStall = () => {
      setIsBuffering(true);
    };

    const handlePlaying = () => {
      setIsBuffering(false);
    };

    const handleFatalFailure = () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.pause();
      setIsBuffering(false);
      setIsPlaying(false);
      setIsAtLiveEdge(false);
      setIsReady(false);
      setIsError(true);
    };

    const handleHlsError = (_event: string, data: ErrorData) => {
      if (!data.fatal) return;
      handleFatalFailure();
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('waiting', handleStall);
    video.addEventListener('stalled', handleStall);

    if (Hls.isSupported()) {
      const hls = new Hls();
      hlsRef.current = hls;

      hls.loadSource(src);
      hls.attachMedia(video);
      const handleLevelUpdated = () => {
        lastLevelUpdateRef.current = Date.now();
        checkLiveEdge();
      };
      hls.on(Hls.Events.LEVEL_UPDATED, handleLevelUpdated);
      hls.on(Hls.Events.ERROR, handleHlsError);

      const edgeCheckInterval = window.setInterval(checkLiveEdge, 1_000);

      return () => {
        hls.off(Hls.Events.LEVEL_UPDATED, handleLevelUpdated);
        hls.off(Hls.Events.ERROR, handleHlsError);
        window.clearInterval(edgeCheckInterval);
        hls.destroy();
        hlsRef.current = null;
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('playing', handlePlaying);
        video.removeEventListener('waiting', handleStall);
        video.removeEventListener('stalled', handleStall);
      };
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.addEventListener('error', handleFatalFailure);
      video.addEventListener('durationchange', checkLiveEdge);
      const edgeCheckInterval = window.setInterval(checkLiveEdge, 1_000);
      return () => {
        window.clearInterval(edgeCheckInterval);
        video.removeEventListener('durationchange', checkLiveEdge);
        video.removeEventListener('error', handleFatalFailure);
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('playing', handlePlaying);
        video.removeEventListener('waiting', handleStall);
        video.removeEventListener('stalled', handleStall);
      };
    }

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('waiting', handleStall);
      video.removeEventListener('stalled', handleStall);
    };
  }, [src, isLive]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const goToLiveEdge = () => {
    const video = videoRef.current;
    const target = hlsRef.current?.liveSyncPosition;
    if (!video || target == null) return;

    video.currentTime = target;
    void video.play().catch(() => {});
    setIsPlaying(true);
    setIsAtLiveEdge(true);
  };

  return {
    videoRef,
    isPlaying,
    isMuted,
    isAtLiveEdge,
    isReady,
    isBuffering,
    isError,
    togglePlay,
    toggleMute,
    goToLiveEdge,
  };
};
