import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

const LIVE_EDGE_THRESHOLD_SECONDS = 3;

export const useVideoControls = (
  videoRef: RefObject<HTMLVideoElement | null>,
  isInitialMuted = false,
) => {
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

    function handleTimeUpdate() {
      const seekable = video!.seekable;
      if (seekable.length === 0) return;

      const liveEdge = seekable.end(seekable.length - 1);
      const behind = liveEdge - video!.currentTime;
      setIsAtLiveEdge(behind <= LIVE_EDGE_THRESHOLD_SECONDS);
    }

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, []);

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
    if (!video) return;

    const seekable = video.seekable;
    if (seekable.length === 0) return;

    video.currentTime = seekable.end(seekable.length - 1);
    video.play();
    setIsPlaying(true);
  };

  return {
    isPlaying,
    isMuted,
    isAtLiveEdge,
    togglePlay,
    toggleMute,
    goToLiveEdge,
  };
};
