import { recordingVideoUrl, useRecording } from '#/api/recordings';
import { Button } from '#/components/ui/button';
import { VideoPlayer } from './VideoPlayer';

const formatDuration = (s: number) =>
  `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;

export function OfflineView({
  streamId,
  username,
  isOwner,
}: {
  streamId: string;
  username: string;
  isOwner: boolean;
}) {
  const { data } = useRecording(streamId);

  if (!data?.available) {
    return (
      <div className="bg-muted/40 mb-3 flex items-center justify-center border-b px-4 py-12">
        <p className="text-lg font-medium">{username} is offline</p>
      </div>
    );
  }

  const capped = data.durationSec >= 4 * 3600 - 120;

  return (
    <div className="mb-3 flex flex-col gap-2">
      <div className="aspect-video w-full bg-black">
        <VideoPlayer
          key={data.endedAt}
          src={recordingVideoUrl(streamId)}
          isLive={false}
        />
      </div>
      <div className="flex items-center justify-between gap-4 px-4 text-sm">
        <div>
          <p className="font-medium">
            Last stream · {new Date(data.endedAt).toLocaleDateString()} ·{' '}
            {formatDuration(data.durationSec)}
          </p>
          {capped && (
            <p className="text-muted-foreground">
              Recordings are limited to the first 4 hours.
            </p>
          )}
        </div>
        {isOwner && (
          <Button
            variant="outline"
            size="sm"
            render={<a href={recordingVideoUrl(streamId, true)} />}
            nativeButton={false}
          >
            Download
          </Button>
        )}
      </div>
    </div>
  );
}
