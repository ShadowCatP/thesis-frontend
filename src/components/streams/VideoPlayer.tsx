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
import { Slider } from '../ui/slider';

interface VideoPlayerProps {
  src: string;
  isLive: boolean;
  isInitialMuted?: boolean;
}

export const VideoPlayer = ({
  src,
  isLive,
  isInitialMuted,
}: VideoPlayerProps) => {
  const [isHovering, setIsHovering] = useState(false);

  const hasVideo = Boolean(src);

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
    currentTime,
    duration,
    togglePlay,
    toggleMute,
    seek,
    goToLiveEdge,
    toggleFullscreen,
  } = useVideoControls(src, isLive, isInitialMuted, isLive);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full bg-black"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <video
        ref={videoRef}
        autoPlay={isLive}
        muted={isMuted}
        onClick={togglePlay}
        className="h-full w-full object-cover"
      />

      {!hasVideo && (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-white">
          <p>Stream is offline</p>
        </div>
      )}

      {hasVideo && isError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-white">
          <p>Video player error</p>
        </div>
      )}

      {hasVideo && !isError && (!isReady || isBuffering) && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <LoaderCircle
            className="animate-spin text-white"
            aria-label="Loading stream"
          />
        </div>
      )}

      <div
        className={`absolute right-0 bottom-0 left-0 flex gap-1 bg-black/60 p-2 text-white transition-opacity ${
          !isLive ? 'flex-col items-stretch' : 'items-center'
        } ${isHovering ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={(event) => event.stopPropagation()}
      >
        {!isLive && (
          <Slider
            min={0}
            max={duration || 1}
            step={0.1}
            value={[Math.min(currentTime, duration || 0)]}
            onValueChange={(value) => {
              const nextValue = Array.isArray(value) ? value[0] : value;
              seek(nextValue ?? 0);
            }}
            disabled={!duration}
            aria-label="Seek video"
            className="w-full cursor-pointer **:data-[slot=slider-thumb]:size-3 **:data-[slot=slider-track]:bg-white/30"
          />
        )}

        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="text-white hover:bg-white/20 hover:text-white"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </Button>
          </div>

          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="text-white hover:bg-white/20 hover:text-white"
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </Button>

            {isLive && (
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
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="hover:text -white text-white hover:bg-white/20"
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
