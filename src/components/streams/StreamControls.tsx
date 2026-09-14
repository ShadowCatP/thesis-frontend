import { useUpdateStream } from '#/api/streams';
import type { PublicStream } from '#/api/streams';
import { useForm } from '@tanstack/react-form';
import { useState } from 'react';
import { z } from 'zod';
import { TextField } from '../TextField';

const updateStreamSchema = z.object({
  title: z
    .string()
    .min(1, 'Title cannot be empty')
    .max(100, 'Title is too long'),
});

interface StreamControlsProps {
  stream: PublicStream;
}

export const StreamControls = ({ stream }: StreamControlsProps) => {
  const updateStream = useUpdateStream();
  const [isEditing, setIsEditing] = useState(false);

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
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          )}
        </form.Subscribe>

        <button
          type="button"
          onClick={() => {
            form.reset();
            setIsEditing(false);
          }}
        >
          Cancel
        </button>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <h1 className="text-xl font-bold">{stream.title ?? 'Untitled stream'}</h1>
      {stream.isOwner && (
        <button onClick={() => setIsEditing(true)}>Edit</button>
      )}
    </div>
  );
};
