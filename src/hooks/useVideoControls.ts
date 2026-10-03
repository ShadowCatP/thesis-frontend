import Hls from 'hls.js';
import type { ErrorData } from 'hls.js';
import { useEffect, useRef, useState } from 'react';

const LIVE_EDGE_THRESHOLD_SECONDS = 3;
const PLAYLIST_STALE_THRESHOLD_MS = 3_000;

const getLiveEdgeStatus = (
  video: HTMLVideoElement,
  isLive: boolean,
  hls: Hls | null,
  lastLevelUpdate: number,
  now: number,
): boolean | null => {
  if (!isLive) return null;

  let targetPosition: number | null = null;

  if (hls) {
    if (
      lastLevelUpdate === 0 ||
      now - lastLevelUpdate > PLAYLIST_STALE_THRESHOLD_MS
    ) {
      return false;
    }
    targetPosition = hls.liveSyncPosition ?? null;
  } else if (video.seekable.length > 0) {
    targetPosition = video.seekable.end(video.seekable.length - 1);
  }

  if (targetPosition === null) return null;

  return targetPosition - video.currentTime <= LIVE_EDGE_THRESHOLD_SECONDS;
};

const attemptAutoplay = async (video: HTMLVideoElement) => {
  try {
    await video.play();
  } catch {
    video.muted = true;
    try {
      await video.play();
    } catch {}
  }
};

export const useVideoControls = (
  src: string,
  isLive: boolean,
  isInitialMuted = false,
) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const lastLevelUpdateRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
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
    if (!video || !src) return;

    setIsReady(false);
    setIsAtLiveEdge(false);
    setIsBuffering(false);
    setIsError(false);
    lastLevelUpdateRef.current = 0;

    const checkLiveEdge = () => {
      const status = getLiveEdgeStatus(
        video,
        isLive,
        hlsRef.current,
        lastLevelUpdateRef.current,
        Date.now(),
      );
      if (status !== null) setIsAtLiveEdge(status);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleVolumeChange = () => setIsMuted(video.muted);
    const handleCanPlay = () => {
      setIsReady(true);
      setIsBuffering(false);
      checkLiveEdge();
    };
    const handleStall = () => setIsBuffering(true);
    const handlePlaying = () => setIsBuffering(false);
    const handleLoadedMetadata = () => {
      attemptAutoplay(video);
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
      if (data.fatal) handleFatalFailure();
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('volumechange', handleVolumeChange);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('waiting', handleStall);
    video.addEventListener('stalled', handleStall);
    video.addEventListener('loadedmetadata', handleLoadedMetadata, {
      once: true,
    });

    let edgeCheckInterval: number | undefined;

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;

      hls.loadSource(src);
      hls.attachMedia(video);

      const handleLevelUpdated = () => {
        lastLevelUpdateRef.current = Date.now();
        checkLiveEdge();
      };

      hls.on(Hls.Events.LEVEL_UPDATED, handleLevelUpdated);
      hls.on(Hls.Events.ERROR, handleHlsError);

      if (isLive) {
        edgeCheckInterval = window.setInterval(checkLiveEdge, 1_000);
      }
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.addEventListener('error', handleFatalFailure);
      video.addEventListener('durationchange', checkLiveEdge);

      if (isLive) {
        edgeCheckInterval = window.setInterval(checkLiveEdge, 1_000);
      }
    }

    return () => {
      if (edgeCheckInterval) window.clearInterval(edgeCheckInterval);

      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }

      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('volumechange', handleVolumeChange);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('waiting', handleStall);
      video.removeEventListener('stalled', handleStall);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleFatalFailure);
      video.removeEventListener('durationchange', checkLiveEdge);
    };
  }, [src, isLive]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      await video.play();
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
  };

  const goToLiveEdge = () => {
    const video = videoRef.current;
    if (!video) return;

    let target: number | null = null;

    if (hlsRef.current?.liveSyncPosition) {
      target = hlsRef.current.liveSyncPosition;
    } else if (video.seekable.length > 0) {
      target = video.seekable.end(video.seekable.length - 1);
    }

    if (target == null) return;

    video.currentTime = target;
    video.play().catch(() => {});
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
