import { recordingDownloadUrl, useMyRecording } from '#/api/recordings';
import { Button } from '#/components/ui/button';

export function RecordingDownloadLink() {
  const { data } = useMyRecording();

  if (!data?.available) return null;

  const expiresAt = new Date(data.expiresAt);
  if (expiresAt <= new Date()) return null;

  return (
    <div className="flex items-center justify-between gap-4 rounded-md border p-4 text-left text-sm">
      <div>
        <p className="font-medium">Your last stream was recorded</p>
        <p className="text-muted-foreground">
          Available until {expiresAt.toLocaleTimeString()}, then it's deleted
          permanently.
        </p>
      </div>
      <Button
        render={<a href={recordingDownloadUrl} download />}
        nativeButton={false}
      >
        Download
      </Button>
    </div>
  );
}
