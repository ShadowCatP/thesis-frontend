import Hls from 'hls.js';
import type { ErrorData } from 'hls.js';
import { useEffect, useRef, useState } from 'react';

const LIVE_EDGE_THRESHOLD_SECONDS = 3;
const RECOVERY_COOLDOWN_MS = 2_000;

export const useVideoControls = (src: string, isInitialMuted = false) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const lastRecoveryRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(isInitialMuted);
  const [isAtLiveEdge, setIsAtLiveEdge] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isInitialMuted;
    }
  }, [isInitialMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsReady(false);

    const checkLiveEdge = () => {
      const hls = hlsRef.current;
      const target = hls?.liveSyncPosition;
      if (target == null) return;

      const behind = target - video.currentTime;
      setIsAtLiveEdge(behind <= LIVE_EDGE_THRESHOLD_SECONDS);
    };

    const recoverPlayback = () => {
      const now = Date.now();
      if (now - lastRecoveryRef.current < RECOVERY_COOLDOWN_MS) return;
      lastRecoveryRef.current = now;

      const hls = hlsRef.current;
      if (hls) {
        hls.startLoad();
        if (video.error) hls.recoverMediaError();

        if (hls.liveSyncPosition != null) {
          video.currentTime = hls.liveSyncPosition;
        }
      }

      void video.play().catch(() => {});
      checkLiveEdge();
    };

    const handleCanPlay = () => {
      setIsReady(true);
      setIsBuffering(false);
      setIsPlaying(!video.paused);
      checkLiveEdge();
    };

    const handleStall = () => {
      setIsBuffering(true);
      recoverPlayback();
    };

    const handlePlaying = () => {
      setIsBuffering(false);
    };

    const handleHlsError = (_event: string, data: ErrorData) => {
      if (
        data.fatal ||
        data.details === Hls.ErrorDetails.BUFFER_STALLED_ERROR
      ) {
        recoverPlayback();
      }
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
      hls.on(Hls.Events.LEVELS_UPDATED, checkLiveEdge);
      hls.on(Hls.Events.ERROR, handleHlsError);

      const edgeCheckInterval = window.setInterval(checkLiveEdge, 1_000);

      return () => {
        hls.off(Hls.Events.LEVELS_UPDATED, checkLiveEdge);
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
      video.addEventListener('durationchange', checkLiveEdge);
      const edgeCheckInterval = window.setInterval(checkLiveEdge, 1_000);
      return () => {
        window.clearInterval(edgeCheckInterval);
        video.removeEventListener('durationchange', checkLiveEdge);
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
  }, [src]);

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
    video.play();
    setIsPlaying(true);
  };

  return {
    videoRef,
    isPlaying,
    isMuted,
    isAtLiveEdge,
    isReady,
    isBuffering,
    togglePlay,
    toggleMute,
    goToLiveEdge,
  };
};
