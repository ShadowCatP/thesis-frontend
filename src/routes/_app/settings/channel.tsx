import { getMyStreamOptions } from '#/api/streams';
import { CopyButton } from '#/components/common/CopyButton';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/settings/channel')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(getMyStreamOptions()),
  component: RouteComponent,
});

function RouteComponent() {
  const myStream = Route.useLoaderData();
  const fullStreamKey = `${myStream.id}?token=${myStream.streamKey}`;

  return (
    <main className="flex">
      <section className="w-full max-w-xl border border-black p-4">
        <dl>
          <div>
            <dt>Server</dt>
            <dd className="flex h-8 items-center gap-1">
              <span className="h-full w-full px-2 font-mono text-sm">
                rtmp://localhost:1935
              </span>
              <CopyButton value="rtmp://localhost:1935" size="icon-lg" />
            </dd>
          </div>
          <div>
            <dt>Stream key</dt>
            <dd className="flex h-8 items-center gap-1">
              <input
                type="password"
                readOnly
                value={fullStreamKey}
                className="h-full w-full bg-transparent px-2 font-mono text-sm outline-none"
              />
              <CopyButton value={fullStreamKey} size="icon-lg" />
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
