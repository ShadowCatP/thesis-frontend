import { useVideoControls } from '#/hooks/useVideoControls';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import Hls from 'hls.js';
import { useEffect, useRef, useState } from 'react';

interface VideoPlayerProps {
  src: string;
  isInitialMuted?: boolean;
}

export const VideoPlayer = ({ src, isInitialMuted }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  const {
    isPlaying,
    isMuted,
    isAtLiveEdge,
    togglePlay,
    toggleMute,
    goToLiveEdge,
  } = useVideoControls(videoRef, isInitialMuted);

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

  return (
    <div
      className="relative h-full w-full bg-black"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <video
        ref={videoRef}
        autoPlay
        muted={isMuted}
        onClick={togglePlay}
        className="h-full w-full object-contain"
      />

      <div
        className={`absolute right-0 bottom-0 left-0 flex items-center gap-3 bg-black/60 p-2 text-white transition-opacity ${isHovering ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <button onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button onClick={toggleMute} aria-label={isMuted ? 'Unmute' : 'Mute'}>
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>

        <button
          onClick={goToLiveEdge}
          className="ml-auto flex items-center gap-1 px-2 py-1"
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
