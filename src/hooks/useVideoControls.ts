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
  if (!isLive || !hls) return null;

  if (
    lastLevelUpdate === 0 ||
    now - lastLevelUpdate > PLAYLIST_STALE_THRESHOLD_MS
  ) {
    return false;
  }

  const targetPosition = hls.liveSyncPosition;
  if (targetPosition == null) return null;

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
  isHls = true,
) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const lastLevelUpdateRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(isInitialMuted);
  const [isAtLiveEdge, setIsAtLiveEdge] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isError, setIsError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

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
    setCurrentTime(0);
    setDuration(0);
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
      setDuration(video.duration);
      if (isLive) void attemptAutoplay(video);
    };
    const handleTimeUpdate = () => setCurrentTime(video.currentTime);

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
    video.addEventListener('timeupdate', handleTimeUpdate);

    let hls: Hls | null = null;
    let handleLevelUpdated: (() => void) | undefined;
    let handleHlsError: ((_event: string, data: ErrorData) => void) | undefined;

    if (isHls && Hls.isSupported()) {
      hls = new Hls();
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);

      handleLevelUpdated = () => {
        lastLevelUpdateRef.current = Date.now();
        checkLiveEdge();
      };
      handleHlsError = (_event, data) => {
        if (data.fatal) handleFatalFailure();
      };
      hls.on(Hls.Events.LEVEL_UPDATED, handleLevelUpdated);
      hls.on(Hls.Events.ERROR, handleHlsError);
    } else {
      video.src = src;
      video.load();
    }

    let edgeCheckInterval: number | undefined;
    if (isLive) {
      edgeCheckInterval = window.setInterval(checkLiveEdge, 1_000);
    }

    return () => {
      if (edgeCheckInterval) window.clearInterval(edgeCheckInterval);

      hls?.destroy();
      hlsRef.current = null;
      video.removeAttribute('src');
      video.load();

      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('volumechange', handleVolumeChange);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('waiting', handleStall);
      video.removeEventListener('stalled', handleStall);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [src, isLive, isHls]);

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

  const seek = (time: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = time;
    setCurrentTime(time);
  };

  const goToLiveEdge = () => {
    const video = videoRef.current;
    const target = hlsRef.current?.liveSyncPosition;

    if (!video || target == null) return;

    video.currentTime = target;
    video.play().catch(() => {});
  };

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } catch (err) {
      console.warn('Error toggling fullscreen:', err);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (
        isEditable ||
        event.key.toLowerCase() !== 'f' ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      event.preventDefault();
      void toggleFullscreen();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [toggleFullscreen]);

  return {
    containerRef,
    videoRef,
    isPlaying,
    isMuted,
    isAtLiveEdge,
    isReady,
    isBuffering,
    isError,
    isFullscreen,
    currentTime,
    duration,
    togglePlay,
    toggleMute,
    seek,
    goToLiveEdge,
    toggleFullscreen,
  };
};
