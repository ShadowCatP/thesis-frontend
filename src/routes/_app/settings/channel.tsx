import { getMyStreamOptions, useRotateStreamKey } from '#/api/streams';
import { CopyButton } from '#/components/common/CopyButton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog';
import { Button } from '#/components/ui/button';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/_app/settings/channel')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(getMyStreamOptions()),
  component: RouteComponent,
});

const rtmpServerUrl =
  import.meta.env.VITE_RTMP_URL || `rtmp://${window.location.hostname}:1935`;

function RouteComponent() {
  const myStream = Route.useLoaderData();
  const [isRotateDialogOpen, setIsRotateDialogOpen] = useState(false);
  const [isKeyRotated, setIsKeyRotated] = useState(false);
  const rotateKey = useRotateStreamKey();
  const fullStreamKey = `${myStream.id}?token=${myStream.streamKey}`;

  return (
    <main className="flex">
      <dl className="w-120">
        <div>
          <dt>Server address</dt>
          <dd className="flex h-8 items-center gap-1">
            <input
              type="text"
              readOnly
              aria-label="Server address"
              value={rtmpServerUrl}
              className="h-full w-full bg-transparent px-2 font-mono text-sm outline-none"
            />
            <CopyButton value={rtmpServerUrl} />
          </dd>
        </div>
        <div>
          <dt>Stream key</dt>
          <dd className="flex h-8 items-center gap-1">
            <input
              type="password"
              readOnly
              aria-label="Stream key"
              value={fullStreamKey}
              className="h-full w-full bg-transparent px-2 font-mono text-sm outline-none"
            />
            <CopyButton value={fullStreamKey} />

            <AlertDialog
              open={isRotateDialogOpen}
              onOpenChange={setIsRotateDialogOpen}
            >
              <AlertDialogTrigger
                render={<Button variant="outline">Rotate</Button>}
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Rotate stream key?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This immediately invalidates your current key. If you're
                    live right now, your broadcasting software will disconnect
                    and you'll need to update it with the new key before you can
                    go live again.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel render={<Button variant="outline" />}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    render={<Button disabled={rotateKey.isPending} />}
                    onClick={() => {
                      setIsKeyRotated(false);
                      rotateKey.mutate(undefined, {
                        onSuccess: () => {
                          setIsRotateDialogOpen(false);
                          setIsKeyRotated(true);
                        },
                      });
                    }}
                  >
                    {rotateKey.isPending ? 'Rotating...' : 'Rotate key'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </dd>
          {isKeyRotated ? (
            <p role="status" className="text-sm text-green-600">
              Stream key rotated successfully.
            </p>
          ) : null}
        </div>
      </dl>
    </main>
  );
}
