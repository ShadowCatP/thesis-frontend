import { useVideoControls } from '#/hooks/useVideoControls';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';

interface VideoPlayerProps {
  src: string;
  isInitialMuted?: boolean;
}

export const VideoPlayer = ({ src, isInitialMuted }: VideoPlayerProps) => {
  const [isHovering, setIsHovering] = useState(false);

  const {
    videoRef,
    isPlaying,
    isMuted,
    isAtLiveEdge,
    togglePlay,
    toggleMute,
    goToLiveEdge,
  } = useVideoControls(src, isInitialMuted);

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
