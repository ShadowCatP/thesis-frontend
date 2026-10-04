import { useVideoControls } from '#/hooks/useVideoControls';
import {
  LoaderCircle,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/button';

const HLS_URL = import.meta.env.VITE_HLS_URL;

interface VideoPlayerProps {
  streamId: string;
  isLive: boolean;
  isInitialMuted?: boolean;
}

export const VideoPlayer = ({
  streamId,
  isLive,
  isInitialMuted,
}: VideoPlayerProps) => {
  const [isHovering, setIsHovering] = useState(false);

  const hlsUrl = `${HLS_URL}/${streamId}/index.m3u8`;

  const {
    containerRef,
    videoRef,
    isPlaying,
    isMuted,
    isAtLiveEdge,
    isReady,
    isBuffering,
    isFullscreen,
    isError,
    togglePlay,
    toggleMute,
    goToLiveEdge,
    toggleFullscreen,
  } = useVideoControls(hlsUrl, isLive, isInitialMuted);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full bg-black"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <video
        ref={videoRef}
        autoPlay
        muted={isMuted}
        onClick={togglePlay}
        className="h-full w-full object-cover"
      />

      {!isLive && (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-white">
          <p>Stream is offline</p>
        </div>
      )}

      {isLive && isError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-white">
          <p>Video player error</p>
        </div>
      )}

      {isLive && !isError && (!isReady || isBuffering) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <LoaderCircle
            className="animate-spin text-white"
            aria-label="Loading stream"
          />
        </div>
      )}

      <div
        className={`absolute right-0 bottom-0 left-0 flex items-center gap-1 bg-black/60 p-2 text-white transition-opacity ${
          isHovering ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="text-white hover:bg-white/20 hover:text-white"
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="text-white hover:bg-white/20 hover:text-white"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </Button>

        <Button
          variant="ghost"
          onClick={goToLiveEdge}
          className="ml-auto flex items-center gap-1 px-2 py-1 text-white hover:bg-white/20 hover:text-white"
        >
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              isAtLiveEdge ? 'bg-red-500' : 'bg-gray-400'
            }`}
          />
          LIVE
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          className="text-white hover:bg-white/20 hover:text-white"
        >
          {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </Button>
      </div>
    </div>
  );
};
