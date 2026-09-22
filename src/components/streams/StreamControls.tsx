import { useUpdateStream } from '#/api/streams';
import type { PublicStream } from '#/api/streams';
import { useForm } from '@tanstack/react-form';
import { useState } from 'react';
import { z } from 'zod';
import { TextField } from '../TextField';
import { Button } from '../ui/button';
import { FollowButton } from './FollowButton';

const updateStreamSchema = z.object({
  title: z
    .string()
    .min(1, 'Title cannot be empty')
    .max(100, 'Title is too long'),
});

const pluralRules = new Intl.PluralRules('en');

interface StreamControlsProps {
  stream: PublicStream;
}

export const StreamControls = ({ stream }: StreamControlsProps) => {
  const updateStream = useUpdateStream();
  const [isEditing, setIsEditing] = useState(false);
  const followerLabel =
    pluralRules.select(stream.followerCount) === 'one'
      ? 'follower'
      : 'followers';
  const viewerLabel =
    pluralRules.select(stream.viewerCount) === 'one' ? 'viewer' : 'viewers';

  const form = useForm({
    defaultValues: {
      title: stream.title ?? '',
    },
    validators: {
      onSubmit: updateStreamSchema,
    },
    onSubmit: async ({ value }) => {
      await updateStream.mutateAsync(
        { id: stream.id, data: value },
        {
          onSuccess: () => setIsEditing(false),
        },
      );
    },
  });

  if (isEditing) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="flex flex-wrap items-center gap-3"
      >
        <form.Field name="title">
          {(field) => <TextField field={field} type="text" />}
        </form.Field>

        <form.Subscribe selector={(state) => [state.isSubmitting]}>
          {([isSubmitting]) => (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          )}
        </form.Subscribe>

        <Button
          type="button"
          onClick={() => {
            form.reset();
            setIsEditing(false);
          }}
        >
          Cancel
        </Button>
      </form>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold">
          {stream.title ?? 'Untitled stream'}
        </h1>
        {stream.isOwner && (
          <Button onClick={() => setIsEditing(true)}>Edit</Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <FollowButton
          streamOwnerId={stream.ownerId}
          isFollowing={stream.isFollowing}
        />
        <span>
          {stream.followerCount} {followerLabel}
        </span>
        <span>
          {stream.viewerCount} {viewerLabel}
        </span>
      </div>
    </div>
  );
};
