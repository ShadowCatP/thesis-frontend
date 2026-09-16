import Hls from 'hls.js';
import { useEffect, useRef, useState } from 'react';

const LIVE_EDGE_THRESHOLD_SECONDS = 3;

export const useVideoControls = (src: string, isInitialMuted = false) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(isInitialMuted);
  const [isAtLiveEdge, setIsAtLiveEdge] = useState(true);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isInitialMuted;
    }
  }, [isInitialMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const checkLiveEdge = () => {
      const hls = hlsRef.current;
      const target = hls?.liveSyncPosition;
      if (target == null) return;

      const behind = target - video.currentTime;
      setIsAtLiveEdge(behind <= LIVE_EDGE_THRESHOLD_SECONDS);
    };

    if (Hls.isSupported()) {
      const hls = new Hls();
      hlsRef.current = hls;

      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.LEVELS_UPDATED, checkLiveEdge);

      return () => {
        hls.off(Hls.Events.LEVELS_UPDATED, checkLiveEdge);
        hls.destroy();
        hlsRef.current = null;
      };
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.addEventListener('durationchange', checkLiveEdge);
      return () => video.removeEventListener('durationchange', checkLiveEdge);
    }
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
    togglePlay,
    toggleMute,
    goToLiveEdge,
  };
};
