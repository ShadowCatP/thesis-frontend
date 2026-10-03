import {
  useAdminStreams,
  useDebugVideos,
  useStartLoopStream,
  useStopDebugStream,
  useUploadDebugVideo,
} from '#/api/admin';
import { useCategories } from '#/api/categories';
import { Button } from '#/components/ui/button';
import { useState } from 'react';

const inputClass =
  'border-input h-9 rounded-md border bg-transparent px-2 text-sm';

export function VideoLoopSection() {
  const { data: videos } = useDebugVideos();
  const { data: streams } = useAdminStreams();
  const { data: categories } = useCategories();
  const uploadVideo = useUploadDebugVideo();
  const startLoop = useStartLoopStream();
  const stopStream = useStopDebugStream();

  const [file, setFile] = useState<File | null>(null);
  const [videoName, setVideoName] = useState('');
  const [selectedVideoId, setSelectedVideoId] = useState('');
  const [targetStreamId, setTargetStreamId] = useState('');
  const [categoryId, setCategoryId] = useState('');

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-bold">Loop video as stream</h2>

      <div className="flex items-center gap-2">
        <input
          type="file"
          accept="video/mp4"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <input
          placeholder="Name (optional)"
          value={videoName}
          onChange={(e) => setVideoName(e.target.value)}
          className={inputClass}
        />
        <Button
          disabled={!file || uploadVideo.isPending}
          onClick={async () => {
            if (!file) return;
            await uploadVideo.mutateAsync({
              name: videoName || file.name,
              file,
            });
            setFile(null);
            setVideoName('');
          }}
        >
          {uploadVideo.isPending ? 'Uploading...' : 'Upload'}
        </Button>
      </div>
      <p className="text-xs text-gray-500">
        Must already be H.264/AAC in an MP4 container — it's streamed via -c
        copy, not re-encoded.
      </p>

      <div className="flex items-center gap-2">
        <select
          value={selectedVideoId}
          onChange={(e) => setSelectedVideoId(e.target.value)}
          className={inputClass}
        >
          <option value="">Select a video...</option>
          {videos?.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>

        <select
          value={targetStreamId}
          onChange={(e) => setTargetStreamId(e.target.value)}
          className={inputClass}
        >
          <option value="">Target stream...</option>
          {streams?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.user.username} {s.isLive ? '(live)' : '(offline)'}
            </option>
          ))}
        </select>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className={inputClass}
        >
          <option value="">No category</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <Button
          disabled={!selectedVideoId || !targetStreamId || startLoop.isPending}
          onClick={() =>
            startLoop.mutate({
              videoId: selectedVideoId,
              targetStreamId,
              categoryId: categoryId || undefined,
            })
          }
        >
          Start loop
        </Button>

        <Button
          variant="outline"
          disabled={!targetStreamId || stopStream.isPending}
          onClick={() => stopStream.mutate(targetStreamId)}
        >
          Stop
        </Button>
      </div>
    </section>
  );
}
