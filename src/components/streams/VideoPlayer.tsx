import Hls from 'hls.js';
import { useEffect, useRef, useState } from 'react';

interface VideoPlayerProps {
  src: string;
}

const LIVE_EDGE_THRESHOLD_SECONDS = 3;

export const VideoPlayer = ({ src }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isAtLiveEdge, setIsAtLiveEdge] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);

      return () => hls.destroy();
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    }
  }, [src]);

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

  return (
    <div className="relative h-full w-full bg-black">
      <video ref={videoRef} autoPlay className="h-full w-full object-contain" />

      <div className="absolute right-0 bottom-0 left-0 flex items-center gap-3 bg-black/60 p-2 text-white">
        <button onClick={togglePlay}>{isPlaying ? 'Pause' : 'Play'}</button>
        <button onClick={toggleMute}>{isMuted ? 'Unmute' : 'Mute'}</button>

        <button
          onClick={goToLiveEdge}
          className={`ml-auto flex items-center gap-1 px-2 py-1 ${isAtLiveEdge ? '' : 'border border-white'}`}
        >
          <span
            className={`inline-block h-2 w-2 rounded-full ${isAtLiveEdge ? 'bg-red-500' : 'bg-gray-400'}`}
          />
          LIVE
        </button>
      </div>
    </div>
  );
};
